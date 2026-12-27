---
title: "Discord for Windows 10 and 11: Download x64 or ARM64"
meta: "Download Discord for Windows 10 and 11 from the official link. x64 vs ARM64, install steps, system requirements and Installation has failed fixes."
url: "/en/discord-for-windows/"
alt: "/discord-indir-windows/"
---
# Discord for Windows: Download for Windows 10 and 11

The Discord app for Windows is free and runs on Windows 10 and Windows 11. Computers with an Intel or AMD chip use the x64 file, and computers with a Snapdragon chip use ARM64. The button below downloads the current x64 installer from Discord's own server.

| Detail | Value |
|---|---|
| Minimum version | Windows 10 (64-bit) |
| Processor | x64 and ARM64 |
| File size | About 165 MB |
| File name | DiscordSetup.exe |
| Updates | Automatic |
| Game overlay | Yes |
| Price | Free |
| Developer | Discord Inc. |

[[BUTTON: Download Discord for Windows (x64)]]

> The file comes from Discord's official server. This site is independent and has no connection to Discord Inc.

## Discord Windows Download Links: x64 and ARM64

Discord offers two separate installers for Windows. The right one depends on your processor, not on whether you run Windows 10 or 11. Both buttons always give you the newest stable version.

If you aren't sure, start with x64, because most desktops and laptops use that architecture. Both files are called DiscordSetup.exe, so you can't tell them apart by name after the download. If you grab both, rename one right away.

| Processor | File to download |
|---|---|
| Intel Core, Pentium, Celeron | x64 |
| AMD Ryzen, Athlon | x64 |
| Snapdragon X and other Arm | ARM64 |

### Is My PC x64 or ARM64?

1. Press Windows + I to open Settings.
2. Go to System and choose About at the bottom of the list.
3. Read the "System type" line.
4. Download x64 if it says "x64-based processor", or ARM64 if it says "ARM-based processor".

The same line also tells you whether Windows itself is 32-bit or 64-bit. If it says "32-bit operating system", the current Discord app won't run on that installation. The 32-bit section below explains what you can do then.

### Discord Windows x64

The x64 file is for every 64-bit computer with an Intel or AMD processor. Gaming PCs, office computers and most classic laptops belong here. When we checked on December 27, 2026, the file was about 165 MB, so be suspicious of tiny "Discord setup" files from other sites.

### Discord Windows ARM64

The ARM64 file is the native version for Windows laptops with a Snapdragon processor. Windows 11 can also run x64 programs on Arm chips through emulation, but the native version doesn't need that extra layer. To check which one you have, open the Details tab in Task Manager and look at the Architecture column. It should say ARM64 next to Discord.

## Discord System Requirements for Windows

Windows 10 is the lowest version on Discord's official list. The system also has to be 64-bit, because Discord ended support for 32-bit Windows. This table shows where each Windows version stands today.

| Windows version | Status | Date |
|---|---|---|
| Windows 11 | Supported | Ongoing |
| Windows 10 (64-bit) | Supported | Ongoing |
| 32-bit Windows | Support ended | June 15, 2024 |
| Windows 7, 8, 8.1 | Support ended | March 15, 2024 |

### Does Discord Work on Windows 7, 8 or 8.1?

Discord dropped all three versions on March 15, 2024. An app you installed earlier may still open, but it gets no updates and Discord makes no promise that it stays stable. Avoid modified "Discord for Windows 7" files that people share online. The safe route is to upgrade the computer to Windows 10 or newer.

### Discord for 32-Bit Windows

Support for 32-bit Windows ended on June 15, 2024. If your processor can handle 64-bit, you can install 64-bit Windows and move to the current app. If you can't upgrade, [open Discord in your browser](/en/discord-login/#discord-web-login-in-a-browser) instead. Discord asks for Chrome 108, Edge 86, Opera 72 or Firefox 142 and newer.

### Windows N and KN Editions

Windows N and KN come without the usual media components. Discord recommends installing Microsoft's free Media Feature Pack on these editions. Depending on your hardware, the pack can improve video call quality. Restart the computer after you install it.

## How to Install Discord on Windows 10 and 11

1. Press the x64 or ARM64 button on this page.
2. Save DiscordSetup.exe if your browser asks.
3. Open your Downloads folder and double-click the file.
4. Wait for the setup to finish. Discord opens by itself.
5. [Log in with your account](/en/discord-login/#login-on-the-desktop-app) or create a new one.

![Discord desktop app after installation](/images/discord-pc-indir.webp)

Discord installs itself into your user folder, under %localappdata%. On a shared computer, each Windows account therefore installs its own copy. School and work computers can still block the install through their own rules.

Checking where the file came from takes less than a minute. Right-click it, open Properties and look at the Digital Signatures tab. The original file is signed by Discord Inc. If there's no signature, or the name is different, delete the file without running it.

### Install from the Command Line with winget

Windows 10 and 11 can also install Discord through winget, Microsoft's package manager. Open Terminal and type `winget install Discord.Discord`. The command downloads the installer and runs it for you. If you set up several computers, this is faster than opening a browser every time.

## First Settings After Installation

Discord is ready to use with its default settings. Two things are still worth sorting out early. One is whether the app opens together with Windows, and the other is microphone access.

### Stop Discord from Opening on Startup

Open User Settings in Discord and go to Windows Settings. There you choose whether the app starts with your computer and whether the close button sends it to the system tray. The Startup apps tab in Task Manager does the same job. On a slow computer, turning startup off is a good first step.

### Microphone and Camera Access

If friends can't hear you, check the Windows permission first. Open Settings, go to Privacy & security and choose Microphone. The option "Let desktop apps access your microphone" has to be on. Then pick the right microphone in Discord's voice settings and run a test.

## Discord While Gaming on Windows

Some of Discord's gaming features exist only on Windows. The game overlay is the best-known one. It doesn't work in the [Mac](/en/discord-for-mac/#how-the-mac-app-differs-from-windows) or [Linux](/en/discord-for-linux/#screen-sharing-wayland-and-audio) versions.

### Game Overlay

The overlay shows who is talking and which messages arrive without leaving your game. Discord built the new overlay for games in windowed fullscreen, so it stays hidden in true fullscreen. If you don't see it, switch the game to "borderless windowed" in its display settings. If a game stutters or crashes, turn the overlay off for that game only.

### Push to Talk Not Working in a Game

A game that runs as administrator stops a normally opened Discord from hearing your keys. Close Discord completely, right-click its shortcut and choose "Run as administrator". Discord is also testing a tool called System Helper with some users that fixes this. If you have it, you'll find it under Windows Settings in the app.

### Streaming Your Screen or Game

Join a voice channel, press the screen share icon and pick a window or your whole screen. The Windows app sends sound along with the picture. A free account streams at 720p and 30 FPS. If your game isn't in the list, add it by hand under game activity in User Settings.

## How to Update Discord on Windows

Discord looks for a new version each time it opens and installs it on its own, so you don't need a new file. To get an update right away, quit the app from the system tray and open it again. While the app is open, Ctrl + R reloads it. You'll find your version number at the bottom of User Settings.

If an update gets stuck, the fix depends on the message. For "Update Failed", follow our [update error steps](/en/is-discord-banned-in-turkey/#update-failed-error), and for an endless start screen read about the [Starting problem](/en/is-discord-banned-in-turkey/#stuck-on-checking-for-updates-or-starting). People who want new features early can try [Discord Canary](/en/discord-canary/). It installs next to the normal app.

## Discord Installation Has Failed: How to Fix It

This error appears when the installer can't replace old files or when Discord is still running in the background. Discord's own support team recommends a clean install. Your messages and servers live on Discord's side, so these steps don't harm your account.

1. Right-click the Discord icon in the system tray and quit the app.
2. Open Task Manager and end every Discord process that's left.
3. Press Windows + R, type %appdata% and delete the Discord folder.
4. Type %localappdata% in the same window and delete the Discord folder there too.
5. Restart the computer.
6. Download the current file from this page and run the setup again.

![Discord Update failed error screen on Windows](/images/discord-update-failed-hatasi.webp)

If Windows says a folder is in use, a Discord process is still open. Go back to Task Manager and check the Startup apps tab as well. The same steps apply to the "Discord installation is corrupt" message. If nothing helps, make sure you didn't download the file for the wrong processor.

## How to Uninstall Discord from Windows

1. Quit Discord from the system tray.
2. Open Settings, go to Apps and choose Installed apps.
3. Find Discord and select Uninstall.
4. Delete the Discord folder in %appdata% to remove leftover settings.

Removing the app doesn't close your account. You can carry on with the same account on your phone or in a browser. To remove the account itself, follow our [account deletion steps](/en/discord-login/#deleting-a-discord-account).

## FAQs

### Is Discord free on PC?

Yes, the Windows app is free to download and use. Text chat, voice channels, video calls and screen sharing all work on a free account. A [Nitro subscription](/en/what-is-discord/#is-discord-free-or-paid) is optional and adds extras such as larger uploads and sharper streams.

### Can I open Discord APK on my computer?

No, APK files are made for Android and Windows doesn't run them directly. Use DiscordSetup.exe from this page on your computer. For your phone, go to our [Discord APK](/en/) page. You sign in with the same account on both.

### Should I download Discord x64 or ARM64?

Choose x64 if you have an Intel or AMD processor. Choose ARM64 if your laptop uses an Arm chip such as Snapdragon. If you don't know, look at "System type" under Settings, System, About.

### Why does Task Manager show several Discord processes?

That's normal, because Discord is built on Chromium. The main app, the interface, the graphics process and the crash reporter all run separately. The game overlay adds a few more while it's on. If processes stay after you close the window, quit Discord from the system tray.

### Can I get Discord from the Microsoft Store?

Yes, Discord is in the Microsoft Store too. On a Snapdragon computer, the ARM64 file on this page is the safer pick, because you decide which architecture you install. You don't need old versions from third-party download sites. Discord updates itself the first time it opens anyway.

### Why doesn't the download button work?

If you're in Turkey, the most likely reason is the [access block](/en/is-discord-banned-in-turkey/). It covers discord.com, and the download links use that address. Elsewhere, check your browser's download protection and the rules of your network.
