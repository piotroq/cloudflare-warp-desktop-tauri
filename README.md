# 🚀 Cloudflare WARP Controller (Tauri GUI)

Elegancka, ultralekka nakładka graficzna (GUI) na oficjalnego klienta `warp-cli` dla systemów Linux (zoptymalizowana pod dystrybucję Fedora). Aplikacja została stworzona po to, aby drastycznie poprawić Developer Experience (DX) podczas częstego przełączania kontekstów sieciowych, zarządzania kontenerami Docker i pracy z firmowymi sieciami VPN (np. WireGuard).

## ✨ Główne funkcje

- **Szybkie akcje:** Błyskawiczne łączenie, rozłączanie i sprawdzanie statusu tunelu Cloudflare jednym kliknięciem.
- **System Tray (Zasobnik systemowy):** Aplikacja działa w tle. Zamknięcie okna krzyżykiem minimalizuje ją do ikony obok zegarka.
- **Auto-Watcher (Polling):** Inteligentny wskaźnik stanu połącznia w czasie rzeczywistym.
- **Zarządzanie Split Tunnelingiem:** Wbudowany moduł do wykluczania adresów IP z tunelu WARP (niezbędne, gdy korzystasz z drugiego VPN-a lub serwerów lokalnych).
- **Bezpieczeństwo:** Czysty i bezpieczny kod Rusta w backendzie z restrykcyjnie zdefiniowanymi parametrami wejściowymi (ochrona przed Command Injection).

## 🛠️ Stos technologiczny

- **Silnik / Backend:** [Tauri 2.0](https://v2.tauri.app/) + [Rust](https://www.rust-lang.org/)
- **Frontend:** [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Styling:** [Tailwind CSS v3](https://tailwindcss.com/)
- **Protokół systemowy:** DBus / GTK3 (natywne renderowanie w Linuksie)

---

## ⚙️ Wymagania wstępne (Linux Fedora)

Zanim uruchomisz lub zbudujesz aplikację, musisz posiadać zainstalowanego oficjalnego klienta Cloudflare WARP (`warp-cli`) oraz biblioteki deweloperskie wymagane przez środowisko Tauri i natywny interfejs GTK.

**Instalacja zależności na Fedorze:**

```bash
sudo dnf group install "C Development Tools and Libraries" -y
sudo dnf install webkit2gtk4.1-devel gtk3-devel pango-devel cairo-devel glib2-devel librsvg2-devel dbus-devel pkgconf-pkg-config libappindicator-gtk3-devel -y
```

*Uwaga dla środowiska GNOME:* Upewnij się, że masz włączone rozszerzenie "AppIndicator and KStatusNotifierItem Support", aby ikona w zasobniku systemowym (Tray) renderowała się poprawnie.

## 🚀 Uruchomienie lokalne (Development)

1. Sklonuj repozytorium:
   
   ```bash
   git clone [https://github.com/TwojNick/warp-gui.git](https://github.com/TwojNick/warp-gui.git)
   cd warp-gui
   ```

2. Zainstaluj zależności frontendowe (NPM):
   
   ```bash
   npm install
   ```

3. Uruchom środowisko deweloperskie Tauri:
   
   ```bash
   npm run tauri dev
   ```

## 📦 Budowanie natywnej paczki produkcyjnej (.rpm)

Aby spakować aplikację do natywnego, instalowalnego formatu `.rpm` dla systemu Fedora:

```bash
npm run tauri build
```

Gotowa paczka RPM zostanie wygenerowana w katalogu: `src-tauri/target/release/bundle/rpm/`

Możesz ją zainstalować globalnie w systemie za pomocą polecenia:

```bash
sudo dnf install ./src-tauri/target/release/bundle/rpm/*.rpm
```

## 👨‍💻 Autor

Zaprojektowane i zakodowane z naciskiem na jakość pracy dewelopera. **Piotr Bartosik** | Web Developer & DevOps
