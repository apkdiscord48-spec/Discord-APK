---
title: "Discord for Linux: Download deb, rpm and tar.gz"
meta: "Download Discord for Linux as deb, rpm, tar.gz or pkg.tar.zst from the official links. Install commands for Ubuntu, Mint, Debian, Fedora and Arch."
url: "/en/discord-for-linux/"
alt: "/discord-indir-linux/"
---
# Discord for Linux: Download deb, rpm, tar.gz or Arch Package

Discord's official Linux app is free and comes in four package types. Ubuntu, Debian and Mint users pick deb, Fedora users pick rpm, and Arch users pick pkg.tar.zst. The tar.gz archive covers every other distribution.

| Detail | Value |
|---|---|
| Packages | 4 types |
| Processor | x64 (64-bit) |
| Updates | Automatic |
| Minimum version | Ubuntu 20.04, Debian 11, Fedora 32, openSUSE 16.2 |
| Wayland | Supported |
| File size | About 5 MB |
| Price | Free |
| Developer | Discord Inc. |

[[BUTTON: Download Discord for Linux (deb)]]

> The files come from Discord's official server. This site is independent and has no connection to Discord Inc.

## Discord Linux Download Links: Which Package Do You Need?

The right package depends on your distribution's package manager. All four buttons below give you the newest stable version from Discord's own server. The files are only about 5 MB, because each package holds a small installer that downloads the app itself on first launch.

Every package is built for x64 processors. Run `uname -m` in a terminal before you download. If it prints x86_64, the files on this page will work for you.

| Distribution | Package |
|---|---|
| Ubuntu, Debian, Mint, Pardus | deb |
| Fedora, openSUSE | rpm |
| Arch, Manjaro, CachyOS | pkg.tar.zst |
| Other 64-bit distributions | tar.gz |

### Discord deb: Ubuntu, Debian and Linux Mint

1. Press the deb button on this page.
2. Open a terminal and type `cd ~/Downloads`.
3. Run `sudo apt install ./Discord.deb`.
4. Open Discord from your app menu and log in.

Don't leave out the `./` in the command. It tells apt to look for the package in your current folder and not in the online repository. apt also installs missing dependencies for you, which `dpkg -i` doesn't do. Mint, Pop!_OS and other relatives of Debian use the same steps.

### Discord rpm: Fedora and openSUSE

1. Download Discord.rpm with the rpm button.
2. Go to the folder with the file in your terminal.
3. On Fedora, run `sudo dnf install ./Discord.rpm`.
4. On openSUSE, run `sudo zypper install ./Discord.rpm`.

The official rpm package arrived in May 2026. Before that, most Fedora users installed the community package from RPM Fusion. If that one works well for you, there's no need to switch. Just don't install both at once.

### Discord pkg.tar.zst: Arch, Manjaro and CachyOS

1. Download the file with the pkg.tar.zst button.
2. Go to the folder with the file in your terminal.
3. Run `sudo pacman -U Discord.pkg.tar.zst`.
4. Open Discord from your app menu.

Arch users have a shorter route too. Discord is in Arch's official extra repository, so `sudo pacman -S discord` installs it. The repository version updates along with the rest of your system. For most Arch users, that's the most practical choice.

### Discord tar.gz: Other Distributions

1. Download the archive with the tar.gz button.
2. Unpack it with `tar -xzf Discord.tar.gz`.
3. Enter the new folder with `cd Discord`.
4. Start the app with `./discord`.

The tar.gz archive doesn't use a package manager, so you install any missing libraries yourself. To see Discord in your app menu, copy discord.desktop from the folder to `~/.local/share/applications` and correct the path inside it. Skip this route if your distribution uses deb or rpm. A ready-made package does the same job with one command.

## Install Discord with Flatpak

The Discord package on Flathub is verified and runs on almost any distribution. It's the easiest option on systems with locked system files, such as SteamOS and Bazzite. If Flatpak is set up, type `flatpak install flathub com.discordapp.Discord` in a terminal.

Flatpak runs the app in a sandbox, and that limits a few features. Game Activity can't detect what you're playing, and some folders may not show up when you share files. If those features matter to you, use the deb, rpm or Arch package.

| Topic | Official package | Flatpak |
|---|---|---|
| Game detection | Yes | No |
| File access | Full | Limited |
| Locked systems | Difficult | Easy |
| Updates come from | Discord | Flatpak |

## Discord System Requirements for Linux

Discord officially supports Ubuntu 20.04, Debian 11, Fedora 32, openSUSE 16.2 and newer. If your distribution is based on one of these or something newer, you shouldn't run into trouble on Linux Mint or Pop!_OS either. The command `cat /etc/os-release` shows which version you have.

### Discord on ARM64 and Raspberry Pi

Discord doesn't publish an ARM64 package for Linux. The files on this page won't run on a Raspberry Pi or on a Linux laptop with an Arm processor. On those devices, [use Discord in your browser](/en/discord-login/#discord-web-login-in-a-browser). If you have an Arm computer with Windows, there's a [Windows ARM64 version](/en/discord-for-windows/#discord-windows-arm64).

## How to Update Discord on Linux

Linux users used to download a fresh deb file for every big release. Discord changed that in May 2026, when it brought the automatic updater from Windows to Linux. You now install the package once, and the app updates itself in your home folder without asking for a sudo password.

Updates download only the parts that changed. If you still see a window that tells you to download a new version, you're on an old package. Install the current one from this page and later updates will arrive on their own. The Flatpak version updates with `flatpak update`.

## Screen Sharing, Wayland and Audio

Discord reworked its Wayland support in 2026. Screen sharing now uses your graphics card on GNOME, KDE and in the Steam Deck's Game Mode. When you start a stream, your system shows its own window, and Discord can't see your screen until you approve it.

Sound still has one limit. On Wayland you share the audio of your whole desktop or none at all, and you can't pick a single app. Discord says it's building per-app audio sharing but hasn't given a date. Keep that in mind if music is playing while you stream.

### Push to Talk on Wayland

Wayland doesn't let apps listen to your keyboard in the background. Discord now uses the system's global shortcuts feature, so push to talk works while another window is open. Your desktop asks for approval the first time you set a shortcut. If you refused, change it in the shortcuts section of your system settings.

### Is There a Game Overlay on Linux?

No, Discord's game overlay runs on Windows only. To see who's talking on Linux, keep Discord open on a second screen. The [Mac version](/en/discord-for-mac/#how-the-mac-app-differs-from-windows) has the same limit.

## Common Discord Problems on Linux

If the app doesn't open at all, type `discord` in a terminal and read the error line. A missing library usually comes from an install with dpkg or tar.gz. On deb systems, `sudo apt --fix-broken install` repairs it.

If the window stays black, turn off hardware acceleration in Discord's settings and try again. If a voice channel never finishes connecting, the cause is your network and not the package, and our section on the [RTC connecting error](/en/is-discord-banned-in-turkey/#rtc-connecting-error) explains it. If you're in Turkey, check the current state of the [access block](/en/is-discord-banned-in-turkey/) first.

## How to Uninstall Discord on Linux

The command depends on how you installed the app. Close Discord before you run it.

| Installed with | Command to remove it |
|---|---|
| deb | sudo apt remove discord |
| rpm (Fedora) | sudo dnf remove discord |
| Arch | sudo pacman -R discord |
| Flatpak | flatpak uninstall com.discordapp.Discord |

Your settings stay in your home folder. Delete the `~/.config/discord` folder if you want them gone too. Your account and messages are on Discord's servers, so none of this affects them.

## FAQs

### How do I install Discord on Ubuntu?

Download Discord.deb and run `sudo apt install ./Discord.deb`. The same file works on Ubuntu 20.04 and every later release. If you'd rather not use a terminal, double-click the file and open it with your software store.

### Does Discord work on Linux Mint?

Yes, Mint uses the deb package. Follow the Ubuntu steps on this page, because Mint is built on the same base. Linux Mint 20 and newer match the Ubuntu 20.04 requirement.

### Should I choose deb or tar.gz?

Pick deb if your distribution supports it. apt installs missing libraries, adds the menu icon and makes removal a single command. The tar.gz archive only makes sense on distributions without a ready-made package.

### Can I use Discord on a Steam Deck?

Yes, you can install Discord from the Discover store in Desktop Mode. The store uses the Flathub package. Discord says streaming your screen works in both Desktop Mode and Game Mode.

### Can I open Discord APK on Linux?

No, an APK is made for Android and doesn't run directly on a Linux desktop. Use one of the packages on this page for your computer. For an Android phone, you'll find the current file on our [Discord APK](/en/) page.

### Is there a Discord Canary for Linux?

Yes, Canary and PTB come in the same four package types. Both install next to normal Discord. The buttons are on our [Discord Canary and PTB](/en/discord-canary/) page.
