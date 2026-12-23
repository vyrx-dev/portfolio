---
title: Windows 11 on NixOS with no TPM problems
date: 2026-10-17
tags: [nixos, linux, virtualization]
readTime: 8 min
homeNote: A NixOS module for a Windows VM with TPM 2.0 and Secure Boot.
excerpt: gnome boxes can't do tpm or secure boot for windows 11. here's the setup that actually worked.
---

![windows 11 desktop running on nixos](./windows-final.png)

> **tl;dr:** gnome boxes can't attach a TPM, so windows 11 setup will always reject the VMs it creates. you have to build the machine yourself, and this post has the full setup plus a script that does it in one command.

> **if this is too much reading:** fair, the doomscrolling already got your attention span. copy this whole post into your favorite llm and ask it to walk you through, step by step. i won't tell anyone.

## why a vm

I don't use Windows. My machine runs NixOS, and a friend found that funny: "bro, you don't even have windows, how are you going to run this app lol". So I set up a Windows 11 VM, mostly to prove him wrong.

One warning though: if you game, this is not for you. People do play games in VMs with GPU passthrough, and it works, but that's a project of its own. If you game, play on Linux or just install Windows properly. Don't make your life hard for no reason.

For everything else, a VM is the right setup. Dual booting means partitioning the disk and rebooting every single time. A VM is just an app you open.

GNOME Boxes is the friendly way in, much easier than working with raw libvirt. If you want the hard route, i'm sure you'll find a more efficient way, but for most people this is the one. Boxes even recognizes the Windows 11 ISO. And then setup tells you your PC can't run Windows 11. Which is funny, because this is the same PC that is running everything else right now.

## what actually breaks in gnome boxes

Windows 11 setup checks four things: UEFI firmware, secure boot capable with microsoft's keys enrolled, a TPM 2.0, and at least 4 GB of RAM. Boxes fails the TPM and RAM checks and fakes the secure boot one. Two more things break after the install.

- **No TPM, at all.** GNOME Boxes 50 has zero TPM support. No toggle, no hidden option (I checked the binary for `tpm` strings out of desperation). Setup will not move without a TPM 2.0.
- **2 GB of RAM.** Boxes only gives sensible defaults to ISOs it knows from its OS database. Mine wasn't in there, so it handed the VM 2 GB, and setup died at its own 4 GB check.
- **Secure boot that isn't.** The UEFI option loads secure boot firmware with an empty key store, so it's in setup mode. Setup accepts it, but it's not actually doing secure boot.
- **A network card Windows doesn't know.** Boxes' default NIC is the rtl8139, and Windows 11 doesn't ship that driver anymore. You finish the entire install and the VM just has no internet, with nothing telling you why. It took me way too long to figure that one out.
- **A tiny, laggy screen with no clipboard.** No SPICE driver or agent is loaded, so Windows falls back to basic display mode.

Building the VM myself was less work than fighting each of those one by one.

Also, the 64 GB storage requirement is soft, but don't undershoot it. I gave Windows 30 GB and the install alone left 5 GB free, with zero apps in it. Give it at least 40 GB, or 64 GB if you can spare it.

## the nixos module

On NixOS, all of it is one module. It installs gnome-boxes and swtpm (the software TPM) and defines `win11-vm`, a script that builds the whole VM in one shot: UEFI with microsoft's secure boot keys, TPM 2.0, disk, network, everything. The script pulls in its own tools, so there's nothing else to install.

```nix
{pkgs, ...}:
let
  # Boxes 50 cannot attach a TPM, so its wizard never produces a Windows 11
  # capable machine. This creates the identical domain by hand: UEFI with
  # Secure Boot (Microsoft keys), TPM 2.0 on swtpm, 6 GiB RAM, 30 GiB disk.
  win11-vm = pkgs.writeShellApplication {
    name = "win11-vm";
    runtimeInputs = with pkgs; [libvirt qemu_kvm util-linux coreutils gum];
    text = ''
      set -euo pipefail

      NAME=win11
      ISO="$HOME/Downloads/Windows11_Client_x64_en-us_26300_9457.iso"
      RAM=6G
      DISK_SIZE=30G
      NAME_SET=0
      ISO_SET=0
      RAM_SET=0
      DISK_SET=0

      while [ $# -gt 0 ]; do
        case "$1" in
          --name) NAME="''${2:?--name needs a value}"; NAME_SET=1; shift 2 ;;
          --iso) ISO="''${2:?--iso needs a value}"; ISO_SET=1; shift 2 ;;
          --ram) RAM="''${2:?--ram needs a value}"; RAM_SET=1; shift 2 ;;
          --disk) DISK_SIZE="''${2:?--disk needs a value}"; DISK_SET=1; shift 2 ;;
          -h | --help)
            echo "usage: win11-vm [--name NAME] [--iso PATH] [--ram SIZE] [--disk SIZE]"
            echo "sizes accept 6G, 4096M; a bare ram number means GiB"
            echo "defaults: win11, the ISO in ~/Downloads, 6G ram, 30G disk"
            echo "with no flags it asks for everything interactively"
            exit 0
            ;;
          *)
            echo "error: unknown option $1" >&2
            exit 1
            ;;
        esac
      done

      if [ -t 0 ]; then
        [ "$NAME_SET" = 1 ] || NAME="$(gum input --header "VM name" --value "$NAME")"
        [ "$ISO_SET" = 1 ] || ISO="$(gum input --header "Windows 11 ISO" --value "$ISO")"
        [ "$RAM_SET" = 1 ] || RAM="$(gum input --header "RAM (6G, 4096M)" --value "$RAM")"
        [ "$DISK_SET" = 1 ] || DISK_SIZE="$(gum input --header "Disk size (30G, 64G)" --value "$DISK_SIZE")"
      fi

      if [ -z "$NAME" ] || [ -z "$ISO" ] || [ -z "$RAM" ] || [ -z "$DISK_SIZE" ]; then
        echo "error: name, iso, ram and disk must not be empty" >&2
        exit 1
      fi
      if [[ ! "$RAM" =~ ^[0-9]+([gG]([iI]?[bB])?|[mM]([iI]?[bB])?)?$ ]]; then
        echo "error: ram must be like 6G, 4096M or a bare number of GiB" >&2
        exit 1
      fi
      case "$RAM" in
        *[gG]*) RAM_KIB="$(( ''${RAM%%[gG]*} * 1048576 ))" ;;
        *[mM]*) RAM_KIB="$(( ''${RAM%%[mM]*} * 1024 ))" ;;
        *) RAM_KIB="$((RAM * 1048576))" ;;
      esac
      if [ "$RAM_KIB" -lt 4194304 ]; then
        echo "error: Windows 11 needs at least 4G of RAM" >&2
        exit 1
      fi
      case "$DISK_SIZE" in
        *[!0-9]*) ;;
        *) DISK_SIZE="''${DISK_SIZE}G" ;;
      esac

      IMG_DIR="$HOME/.local/share/gnome-boxes/images"
      DISK="$IMG_DIR/$NAME"
      NVRAM="$HOME/.config/libvirt/qemu/nvram/''${NAME}_VARS.fd"
      OVMF="${pkgs.OVMFFull.fd}/FV"

      if ! command -v swtpm >/dev/null; then
        echo "error: swtpm is not in PATH, rebuild the system first" >&2
        exit 1
      fi
      if [ ! -f "$ISO" ]; then
        echo "error: no ISO at $ISO" >&2
        exit 1
      fi
      if virsh -c qemu:///session dominfo "$NAME" >/dev/null 2>&1; then
        echo "error: domain '$NAME' already exists" >&2
        exit 1
      fi

      mkdir -p "$IMG_DIR" "$(dirname "$NVRAM")"
      [ -f "$DISK" ] || qemu-img create -f qcow2 "$DISK" "$DISK_SIZE"

      UUID="$(uuidgen)"
      MAC="$(printf '52:54:00:%02x:%02x:%02x' $((RANDOM % 256)) $((RANDOM % 256)) $((RANDOM % 256)))"
      XML="$(mktemp)"
      trap 'rm -f "$XML"' EXIT

      cat >"$XML" <<EOF
      <domain type='kvm'>
        <name>$NAME</name>
        <uuid>$UUID</uuid>
        <title>Microsoft Windows 11</title>
        <metadata>
          <boxes:gnome-boxes xmlns:boxes="https://wiki.gnome.org/Apps/Boxes">
            <os-state>installation</os-state>
            <media-id>http://microsoft.com/win/11:1</media-id>
            <media>$ISO</media>
          </boxes:gnome-boxes>
          <libosinfo:libosinfo xmlns:libosinfo="http://libosinfo.org/xmlns/libvirt/domain/1.0">
            <libosinfo:os id="http://microsoft.com/win/11"/>
          </libosinfo:libosinfo>
        </metadata>
        <memory unit='KiB'>$RAM_KIB</memory>
        <currentMemory unit='KiB'>$RAM_KIB</currentMemory>
        <vcpu placement='static'>12</vcpu>
        <os>
          <type arch='x86_64' machine='pc-q35-11.1'>hvm</type>
          <loader readonly='yes' secure='yes' type='pflash' format='raw'>$OVMF/OVMF_CODE.ms.fd</loader>
          <nvram template='$OVMF/OVMF_VARS.ms.fd' templateFormat='raw' format='raw'>$NVRAM</nvram>
          <boot dev='cdrom'/>
          <boot dev='hd'/>
          <bootmenu enable='yes'/>
        </os>
        <features>
          <acpi/>
          <apic/>
          <smm state='on'/>
        </features>
        <cpu mode='host-passthrough' check='none' migratable='on'>
          <topology sockets='1' dies='1' clusters='1' cores='6' threads='2'/>
        </cpu>
        <clock offset='localtime'>
          <timer name='rtc' tickpolicy='catchup'/>
          <timer name='pit' tickpolicy='delay'/>
          <timer name='hpet' present='no'/>
        </clock>
        <on_poweroff>destroy</on_poweroff>
        <on_reboot>destroy</on_reboot>
        <on_crash>destroy</on_crash>
        <pm>
          <suspend-to-mem enabled='no'/>
          <suspend-to-disk enabled='no'/>
        </pm>
        <devices>
          <emulator>/run/current-system/sw/bin/qemu-system-x86_64</emulator>
          <disk type='file' device='disk'>
            <driver name='qemu' type='qcow2' cache='writeback'/>
            <source file='$DISK'/>
            <target dev='sda' bus='sata'/>
          </disk>
          <disk type='file' device='cdrom'>
            <driver name='qemu' type='raw'/>
            <source file='$ISO' startupPolicy='mandatory'/>
            <target dev='hdc' bus='sata'/>
            <readonly/>
          </disk>
          <controller type='usb' index='0' model='qemu-xhci' ports='15'/>
          <!-- e1000: Windows 11 no longer ships the rtl8139 driver -->
          <interface type='user'>
            <mac address='$MAC'/>
            <model type='e1000'/>
          </interface>
          <channel type='spicevmc'>
            <target type='virtio' name='com.redhat.spice.0'/>
          </channel>
          <channel type='spiceport'>
            <source channel='org.spice-space.webdav.0'/>
            <target type='virtio' name='org.spice-space.webdav.0'/>
          </channel>
          <input type='tablet' bus='usb'/>
          <input type='mouse' bus='ps2'/>
          <input type='keyboard' bus='ps2'/>
          <graphics type='spice'>
            <listen type='none'/>
            <image compression='off'/>
            <gl enable='no'/>
          </graphics>
          <sound model='ich9'/>
          <audio id='1' type='spice'/>
          <video>
            <model type='qxl' ram='65536' vram='65536' vgamem='16384' heads='1' primary='yes'>
              <acceleration accel3d='no'/>
            </model>
          </video>
          <memballoon model='virtio'/>
          <tpm model='tpm-crb'>
            <backend type='emulator' version='2.0'/>
          </tpm>
        </devices>
      </domain>
      EOF

      virsh -c qemu:///session define "$XML"
      virsh -c qemu:///session start "$NAME"
      echo "$NAME is running, open GNOME Boxes and click it to install Windows"
    '';
  };
in {
  # gnome-boxes shows the VM in its UI. swtpm must be on the session
  # daemon's PATH, otherwise libvirt reports "TPM version '2.0' is not
  # supported" even though swtpm is installed.
  virtualisation.libvirtd = {
    enable = true;
    qemu = {
      package = pkgs.qemu_kvm;
      runAsRoot = true;
      swtpm.enable = true; # TPM emulation for Windows 11 / secure boot
    };
  };

  environment.systemPackages = [pkgs.gnome-boxes pkgs.swtpm win11-vm];
}

```

Rebuild, then run:

```
win11-vm              # asks for name, iso, ram, disk
win11-vm --disk 64G   # flags skip the prompts
win11-vm --help       # all flags and defaults
```

Defaults:

- a VM named `win11` using the ISO in `~/Downloads`
- 6 GiB of RAM and a 30 GB disk by default, so pass `--disk 64G` if you'll install apps
- sizes accept `6G`, `4096M`, or a bare number for GiB

Everything lands where GNOME Boxes expects it, so Boxes picks the VM up like one of its own.

## installing windows

1. Grab the ISO from [microsoft.com/software-download/windows11](https://www.microsoft.com/software-download/windows11) and drop it in `~/Downloads`. If your file has a different name, pass it with `--iso` or change the default in the script.
2. Run `win11-vm` and answer the four prompts.
3. Open GNOME Boxes. The VM is there, ISO already attached, ready to boot. Click it and install Windows like you would on any PC.
4. Keep Boxes open during the install. The VM is set to power off on reboot and Boxes starts it again, which is how Windows setup survives its reboots. Close Boxes and the machine just sits there, powered off in the middle of the install.
5. At the product key screen, a retail key works. If you were about to pull the OEM key out of your laptop's firmware, don't bother: Windows treats a VM as a new device, and activation will fail because the firmware tables aren't there. Skip that screen if you're not sure.

![windows 11 installing inside gnome boxes](./windows-11-showing-vm-not-expanded.png)

## after install: one download fixes the screen

The screen and copy paste just need the SPICE guest tools. Download the exe below inside the VM, run it, and reboot.

[spice-guest-tools-latest.exe](https://www.spice-space.org/download/windows/spice-guest-tools/spice-guest-tools-latest.exe)

After that reboot the screen follows the Boxes window, copy paste works both ways, and F11 makes it fullscreen.

## changing ram or disk later

Both are simple, but power the VM off first.

- CPUs and RAM: open the VM's preferences in Boxes and just edit them.
- Disk: `qemu-img resize ~/.local/share/gnome-boxes/images/win11 +30G`, then extend the volume inside Windows' disk management.

![gnome boxes preferences showing 12 cpus, 6 gib of memory and a 30 gib disk](./vm-preferences-settings.png)

## the gotchas

- **Use e1000, not virtio.** Virtio NICs need guest drivers that Windows doesn't ship. The e1000 drivers are already inside Windows, so networking works the moment you land on the desktop.
- **Secure boot needs SMM.** Without `<smm state='on'/>` on a q35 machine, the secure boot firmware won't run. The script has it. Don't half copy the config.
- **`TPM version '2.0' is not supported`** means the libvirt daemon can't find swtpm, not that the feature is missing. Install swtpm system wide, then `pkill -x virtqemud` so the daemon restarts and picks it up.
- **If qemu complains about `/dev/kvm`**, that's a group permission thing: add yourself to the `kvm` group.
- **Skip the bypass tricks.** Yes, registry hacks can skip the TPM check, but then you're patching around a requirement forever instead of solving it once. A software TPM costs you nothing here.
- **Ghost VMs in Boxes.** Delete a VM and Boxes may keep showing its tile. Restart Boxes and it's gone.
- **Not on NixOS?** All of this is plain libvirt. You need an edk2-ovmf package that includes microsoft's enrolled keys, swtpm, and KVM. The domain XML is the same, it just points at different firmware paths.

Windows stays in its own window, and setting the whole thing up from scratch is one command.

And next time some friend says "bro, you don't even have windows", you know exactly what to open.
