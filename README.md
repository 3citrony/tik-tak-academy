# 🕰️ Tik-Tak Academy

Prosta gra w przeglądarce, która uczy dzieci odczytywać zegar ze wskazówkami.

Otwórz `index.html` w przeglądarce, nic nie trzeba instalować.

## Etapy
1. **Godziny** – krótka, czerwona wskazówka.
2. **Minuty** – długa, niebieska wskazówka, liczenie co 5.
3. **Godziny i minuty** – obie wskazówki naraz.
4. **Wyzwanie** – losowa godzina: ustaw ją na zegarze albo wpisz w okienko.

Każdy etap zaczyna się krótką lekcją z zegarem do przesuwania, potem jest 5 zadań.
Zadania losują się z „talii”: ta sama godzina nie wróci, dopiero gdy padną wszystkie pozostałe.

Przełącznik **„Minuty co do jednej”** (domyślnie włączony) pozwala na dowolne minuty, np. 7:43. Po wyłączeniu są tylko pełne piątki (7:45).

Przełącznik **„Trudniej”** (w menu i przy zadaniach) ukrywa niebieskie podpisy minut 5, 10, 15… w zadaniach i wyzwaniu, więc zostają tylko cyfry 1–12 na tarczy. W lekcjach podpisy zostają, bo tam dziecko się ich uczy.

Gwiazdki i ustawienie przełącznika zapisują się w przeglądarce (localStorage).

## Pliki
- `index.html` – ekrany gry
- `style.css` – wygląd
- `clock.js` – tarcza zegara (SVG) z przeciąganymi wskazówkami
- `game.js` – lekcje, zadania i sprawdzanie odpowiedzi
