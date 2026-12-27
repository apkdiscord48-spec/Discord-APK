---
title: "Discord Linux İndir: Ubuntu, Fedora, Arch Kurulumu"
meta: "Discord'u Linux için deb, rpm, tar.gz veya pkg.tar.zst olarak resmi bağlantıdan indirin. Ubuntu, Mint, Pardus, Fedora ve Arch komutları."
url: "/discord-indir-linux/"
alt: "/en/discord-for-linux/"
---
# Linux İçin Discord İndir: deb, rpm, tar.gz ve Arch Paketi

Discord'un resmi Linux uygulaması ücretsizdir ve dört paket türünde gelir. Ubuntu, Mint ve Pardus kullanıcıları deb, Fedora kullanıcıları rpm, Arch kullanıcıları pkg.tar.zst dosyasını seçer. Diğer dağıtımlar için tar.gz arşivi var.

| Bilgi | Değer |
|---|---|
| Paketler | 4 tür |
| İşlemci | x64 (64 bit) |
| Güncelleme | Otomatik |
| En düşük sürüm | Ubuntu 20.04, Debian 11, Fedora 32, openSUSE 16.2 |
| Wayland | Destekleniyor |
| Dosya boyutu | Yaklaşık 5 MB |
| Fiyat | Ücretsiz |
| Geliştirici | Discord Inc. |

[[BUTTON: Linux İçin Discord İndir (deb)]]

> Dosyalar Discord'un resmi sunucusundan iner. Bu site bağımsızdır, Discord Inc. ile bağlantısı yoktur.

## Discord Linux İndirme Bağlantıları: Hangi Paket Sizin İçin?

Doğru paket, dağıtımınızın paket yöneticisine bağlı. Aşağıdaki dört düğme de Discord'un kendi sunucusundaki en güncel kararlı sürümü verir. Dosyaların boyutu yaklaşık 5 MB, çünkü paket yalnızca küçük bir kurucu içeriyor ve uygulamanın kendisini ilk açılışta indiriyor.

Bütün paketler x64 işlemci için hazırlanmış. İndirmeden önce terminalde `uname -m` komutunu çalıştırın. Sonuç x86_64 ise bu sayfadaki dosyalar size uygun.

| Dağıtım | Paket |
|---|---|
| Ubuntu, Debian, Mint, Pardus | deb |
| Fedora, openSUSE | rpm |
| Arch, Manjaro, CachyOS | pkg.tar.zst |
| Diğer 64 bit dağıtımlar | tar.gz |

### Discord deb: Ubuntu, Debian, Linux Mint ve Pardus

1. Bu sayfadaki deb düğmesine basın.
2. Terminali açın ve `cd ~/Downloads` yazın. Klasörünüzün adı Türkçeyse `cd ~/İndirilenler` kullanın.
3. `sudo apt install ./Discord.deb` komutunu çalıştırın.
4. Uygulama menüsünden Discord'u açın ve giriş yapın.

Komutun içindeki `./` işaretini atlamayın. Bu işaret apt'a paketi depoda değil, bulunduğunuz klasörde aramasını söyler. apt ayrıca eksik bağımlılıkları kendisi kurar, `dpkg -i` komutu ise bunu yapmaz. Pardus ve Mint Debian ailesinden geldiği için aynı adımları kullanır.

### Discord rpm: Fedora ve openSUSE

1. rpm düğmesiyle Discord.rpm dosyasını indirin.
2. Terminalde dosyanın olduğu klasöre geçin.
3. Fedora'da `sudo dnf install ./Discord.rpm` komutunu çalıştırın.
4. openSUSE'de `sudo zypper install ./Discord.rpm` komutunu kullanın.

Resmi rpm paketi Mayıs 2026'da geldi. Ondan önce Fedora kullanıcıları çoğunlukla RPM Fusion deposundaki topluluk paketini kuruyordu. O paket sizde sorunsuz çalışıyorsa değiştirmeniz gerekmez. İkisini aynı anda kurmayın.

### Discord pkg.tar.zst: Arch, Manjaro ve CachyOS

1. pkg.tar.zst düğmesiyle dosyayı indirin.
2. Terminalde dosyanın olduğu klasöre geçin.
3. `sudo pacman -U Discord.pkg.tar.zst` komutunu çalıştırın.
4. Discord'u uygulama menüsünden açın.

Arch kullanıcılarının daha kısa bir yolu da var. Discord, Arch'ın resmi extra deposunda yer alıyor ve `sudo pacman -S discord` komutuyla kurulur. Depo sürümü sistem güncellemeleriyle birlikte yenilenir. Çoğu Arch kullanıcısı için en pratik seçenek bu.

### Discord tar.gz: Diğer Dağıtımlar

1. tar.gz düğmesiyle arşivi indirin.
2. `tar -xzf Discord.tar.gz` komutuyla arşivi açın.
3. Çıkan klasöre `cd Discord` komutuyla girin.
4. `./discord` komutuyla uygulamayı başlatın.

tar.gz paket yöneticisi kullanmaz, bu yüzden eksik kütüphaneleri sizin kurmanız gerekir. Uygulamayı menüde görmek için klasördeki discord.desktop dosyasını `~/.local/share/applications` altına kopyalayın ve içindeki yolu düzenleyin. Dağıtımınız deb veya rpm kullanıyorsa bu yolu seçmeyin. Hazır paket aynı işi tek komutla yapar.

## Flatpak ile Discord Kurulumu

Flathub'daki Discord paketi doğrulanmış durumda ve hemen her dağıtımda çalışıyor. SteamOS ve Bazzite gibi sistem dosyaları kilitli dağıtımlarda en rahat yol bu. Flatpak kuruluysa terminale `flatpak install flathub com.discordapp.Discord` yazmanız yeterli.

Flatpak uygulamayı bir korumalı alanda çalıştırır, bu da bazı özellikleri sınırlar. Oynadığınız oyunu algılayan Oyun Etkinliği çalışmaz ve dosya paylaşırken bazı klasörleri göremeyebilirsiniz. Bu özellikler sizin için önemliyse deb, rpm veya Arch paketini kullanın.

| Konu | Resmi paket | Flatpak |
|---|---|---|
| Oyun algılama | Var | Yok |
| Dosya erişimi | Tam | Sınırlı |
| Kilitli sistemler | Zor | Kolay |
| Güncelleme | Discord | Flatpak |

## Linux İçin Discord Sistem Gereksinimleri

Discord resmi olarak Ubuntu 20.04, Debian 11, Fedora 32, openSUSE 16.2 ve üzerini destekliyor. Bu sürümlerden yeni bir dağıtım kullanıyorsanız Linux Mint, Pardus veya Pop!_OS gibi türevlerde de sorun beklemeyin. Dağıtımınızın sürümünü `cat /etc/os-release` komutu gösterir.

### ARM64 ve Raspberry Pi'de Discord

Discord, Linux için ARM64 paketi yayınlamıyor. Raspberry Pi ve Arm işlemcili Linux dizüstü bilgisayarlarda bu sayfadaki dosyalar çalışmaz. Böyle bir cihazda [Discord'u tarayıcıdan kullanın](/discord-giris/#tarayicidan-discord-web-giris). Arm işlemcili bir Windows bilgisayarınız varsa [Windows ARM64 sürümü](/discord-indir-windows/#discord-windows-arm64) mevcut.

## Discord Linux'ta Nasıl Güncellenir?

Eskiden Linux kullanıcıları her büyük sürümde yeni bir deb dosyası indirmek zorundaydı. Discord bunu Mayıs 2026'da değiştirdi ve Windows'taki otomatik güncelleyiciyi Linux'a taşıdı. Artık paketi bir kez kuruyorsunuz, uygulama kendini ev klasörünüzde güncelliyor ve sudo şifresi istemiyor.

Güncellemeler yalnızca değişen kısımları indirir. Hâlâ "yeni sürümü indirin" penceresini görüyorsanız eski bir paket kullanıyorsunuz demektir. Bu sayfadan güncel paketi kurun, sonraki güncellemeler kendiliğinden gelir. Flatpak sürümü ise `flatpak update` komutuyla yenilenir.

## Ekran Paylaşımı, Wayland ve Ses

Discord 2026'da Wayland desteğini baştan geliştirdi. Ekran paylaşımı artık GNOME, KDE ve Steam Deck'in oyun modunda ekran kartını kullanarak çalışıyor. Paylaşımı başlattığınızda sistem size bir pencere gösterir ve siz onay vermeden Discord ekranınızı göremez.

Seste bir sınır sürüyor. Wayland'de ya bütün masaüstünün sesini paylaşırsınız ya da hiç ses göndermezsiniz, tek bir uygulamanın sesini seçemezsiniz. Discord uygulama bazlı ses paylaşımı üzerinde çalıştığını açıkladı, ama tarih vermedi. Müzik çalarken yayın yapacaksanız bunu hesaba katın.

### Wayland'de Bas Konuş

Wayland, uygulamaların arka planda klavyeyi dinlemesine izin vermez. Discord bunun için sistemin genel kısayol arayüzünü kullanıyor ve bas konuş artık başka bir pencere açıkken de çalışıyor. Kısayolu ilk kez ayarladığınızda masaüstünüz onay ister. Onayı reddettiyseniz sistem ayarlarındaki kısayollar bölümünden değiştirin.

### Oyun İçi Arayüz Linux'ta Var mı?

Hayır, Discord'un oyun içi arayüzü yalnızca Windows'ta çalışıyor. Linux'ta kimin konuştuğunu görmek için Discord'u ikinci ekranda açık tutabilirsiniz. Bu fark [Mac sürümünde](/discord-indir-mac/#mac-surumunun-windowstan-farklari) de aynı.

## Linux'ta Sık Görülen Discord Sorunları

Uygulama hiç açılmıyorsa terminalde `discord` yazın ve çıkan hata satırını okuyun. Eksik kütüphane hatası, çoğunlukla dpkg veya tar.gz ile yapılan kurulumlarda çıkar. deb kullananlar bunu `sudo apt --fix-broken install` komutuyla düzeltir.

Pencere siyah kalıyorsa Discord ayarlarında donanım hızlandırmayı kapatıp yeniden deneyin. Sesli kanalda bağlanma yazısı bitmiyorsa sorun paketle değil, ağla ilgilidir ve [RTC bağlanıyor hatası](/discord-acildi-mi/#discord-rtc-baglaniyor-hatasi) bölümümüz bunu anlatıyor. Türkiye'den bağlanırken önce [erişim engelinin](/discord-acildi-mi/) güncel durumuna bakın.

## Discord Linux'tan Nasıl Kaldırılır?

Kaldırma komutu, kurarken kullandığınız yola göre değişir. Komutu çalıştırmadan önce Discord'u kapatın.

| Kurulum yolu | Kaldırma komutu |
|---|---|
| deb | sudo apt remove discord |
| rpm (Fedora) | sudo dnf remove discord |
| Arch | sudo pacman -R discord |
| Flatpak | flatpak uninstall com.discordapp.Discord |

Ayar dosyaları ev klasörünüzde kalır. Onları da silmek isterseniz `~/.config/discord` klasörünü kaldırın. Hesabınız ve mesajlarınız Discord'un sunucularında durduğu için bu işlemden etkilenmez.

## Sıkça Sorulan Sorular

### Discord Ubuntu'ya nasıl kurulur?

Discord.deb dosyasını indirin ve `sudo apt install ./Discord.deb` komutunu çalıştırın. Aynı dosya Ubuntu 20.04 ve sonraki bütün sürümlerde geçerli. Terminal kullanmak istemiyorsanız dosyaya çift tıklayıp uygulama mağazasıyla da açabilirsiniz.

### Pardus'ta Discord çalışır mı?

Evet, Pardus Debian tabanlı olduğu için deb paketini kullanır. Pardus 21 ve üzeri, Discord'un istediği Debian 11 tabanını karşılıyor. Kurulum adımları Ubuntu ile aynı.

### deb mi, tar.gz mi seçmeliyim?

Dağıtımınız deb destekliyorsa deb seçin. apt eksik kütüphaneleri kurar, menü simgesini ekler ve kaldırmayı tek komuta indirir. tar.gz yalnızca hazır paketi olmayan dağıtımlar için mantıklı.

### Steam Deck'te Discord kullanılır mı?

Evet, masaüstü modunda Discover mağazasından Discord'u kurabilirsiniz. Mağaza Flathub paketini yükler. Discord, ekran yayınının hem masaüstü modunda hem oyun modunda çalıştığını açıkladı.

### Discord APK Linux'ta açılır mı?

Hayır, APK dosyası Android içindir ve Linux masaüstünde doğrudan çalışmaz. Bilgisayarınız için bu sayfadaki paketlerden birini kullanın. Android telefonunuz için [Discord APK](/) sayfamızda güncel dosya var.

### Linux için Discord Canary var mı?

Evet, Canary ve PTB sürümleri de aynı dört paket türünde geliyor. İkisi de normal Discord'un yanına kurulur. Düğmeler [Discord Canary ve PTB](/discord-canary/) sayfamızda.
