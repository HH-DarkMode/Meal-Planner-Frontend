# Meal Planner – Frontend

[![Frontend CI](https://github.com/HH-DarkMode/Meal-Planner-Frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/HH-DarkMode/Meal-Planner-Frontend/actions/workflows/ci.yml)

## Tärkeimmät ominaisuudet

Käyttäjä voi esimerkiksi:

* rekisteröityä ja kirjautua sovellukseen
* määrittää päivittäisen kalorimääränsä
* määrittää proteiini-, hiilihydraatti- ja rasvatavoitteensa
* määrittää ruokavalioon liittyviä rajoitteita
* ilmoittaa kotona olevia raaka-aineita
* hakea elintarvikkeita
* luoda tekoälyn avulla reseptejä
* muodostaa yhden tai useamman päivän meal planin
* tarkastella aterioiden ravintoarvoja
* vaihtaa yksittäisen aterian uuteen
* tarkastella reseptien valmistusohjeita
* muodostaa ostoslistan viikon meal planin perusteella
* merkitä suunnitellut ateriat syödyiksi ja seurata ateria- sekä käyttöpäivästreakkeja

## Käyttöliittymä

Sovelluksen alustava käyttöliittymä sisältää esimerkiksi:

### Dashboard

Käyttäjä näkee päivän ateriat sekä ravitsemustavoitteiden etenemisen.

### Meal Planner

Viikko- tai kalenterinäkymä, josta käyttäjä voi tarkastella ja muokata viikon aterioita.

### Recipe

Reseptin nimi, ainesosat, valmistusohjeet sekä ravintoarvot.

### Shopping List

Automaattisesti meal planin perusteella muodostettu ostoslista.

## Ravintotavoitteiden laskenta

Profiilisivu laskee käyttäjän tiedoista arvion päivittäisistä tavoitteista
([src/Profile.tsx](src/Profile.tsx)). Arvoja voi muokata käsin ennen tallennusta.

1. **Perusaineenvaihdunta** Mifflin-St Jeorin kaavalla ilman ikätermiä, koska
   ikää ei kysytä: 10 × paino (kg) + 6,25 × pituus (cm) + 5 (mies) tai − 161 (nainen).
2. **Kalorit** = perusaineenvaihdunta × 1,4 (aktiivisuuskerroin) × tavoitteen
   kerroin, pyöristettynä 50 kcal:n tarkkuuteen.

   | Tavoite | Kerroin |
   |---|---|
   | Aggressive bulk | 1,2 |
   | Bulk | 1,1 |
   | Healthy diet | 1,0 |
   | Cut | 0,85 |
   | Aggressive cut | 0,75 |

3. **Proteiini** 2,0 g painokiloa kohden. Bulk ja aggressive bulk 1,8 g/kg.
   High protein -ruokavalio 2,2 g/kg tavoitteesta riippumatta.
4. **Rasva** 0,8 g/kg.
5. **Hiilihydraatit** saavat loput kalorit (proteiini ja hiilihydraatit 4 kcal/g, rasva 9 kcal/g).
6. **Low carb** rajaa hiilihydraatit enintään 20 %:iin kaloreista. Silloin rasva
   saa loput kalorit.

Esimerkiksi 70 kg, 180 cm, mies, aggressive bulk ja low carb:
3050 kcal, proteiini 126 g, hiilihydraatit 153 g, rasva 215 g.

Kun painoa, pituutta, sukupuolta, tavoitetta, low carbia tai high proteinia
muutetaan, tavoitteet lasketaan uudelleen ja käsin syötetyt arvot korvautuvat.
Muut ruokavaliot (esim. vegan) eivät vaikuta tavoitteisiin.

Ruokavaliot vaikuttavat myös reseptiehdotuksiin. Backend ehdottaa low carb
-käyttäjälle vain reseptejä, joissa hiilihydraateista tulee enintään 20 %
energiasta, ja high protein -käyttäjälle reseptejä, joissa proteiinista tulee
vähintään 25 % energiasta.

## Toteutusteknologiat

Frontend käyttää seuraavia teknologioita:

* **React**
* **TypeScript**
* **Vite**
* **CSS**
* REST API
* **Axios** backend-kommunikaatioon

Backendin lähdekoodi on [Meal-Planner-Backend-repositoriossa](https://github.com/HH-DarkMode/Meal-Planner-Backend).

## Testit

Vitest-yksikkötestit kattavat frontendin API-apufunktioita ja päivämäärälogiikkaa.
Playwrightin E2E-testit varmistavat esimerkiksi kirjautumisen, profiilin ja
viikkosuunnitelman selaimessa. Testit ajetaan komennoilla:

```powershell
npm test
npm test -- --coverage
npm run test:e2e
```

Vitest-testit, E2E-testit ja tuotantobuildi ajetaan myös GitHub Actions
CI-workflow'ssa push- ja pull request -tapahtumissa `main`-haaraan.

Coverage-mittaus 28.11.2026 (frontend- ja backend-luvut ovat erillisiä):

| Testikokonaisuus | Testejä | Rivikattavuus | Haaraumakattavuus |
|---|---:|---:|---:|
| Frontend Vitest | 69 | 86,82 % | 82,60 % |
| Backend JaCoCo | 76 | 74,04 % | 69,47 % |

Backend-testit ja coverage-raportti ajetaan backend-repositoriossa:

```powershell
.\mvnw.cmd test
.\mvnw.cmd org.jacoco:jacoco-maven-plugin:0.8.14:prepare-agent test org.jacoco:jacoco-maven-plugin:0.8.14:report
```

Mittaus ei kata E2E-testejä koodikattavuuslukuihin. Nykyiset testit menevät
läpi: 69 Vitest-testiä, 13 Playwright-testiä ja 76 backend-testiä.

## Backend-autentikointi

Kirjautuminen ja rekisteröityminen palauttavat käyttäjänimen ja JWT-tokenin.
Frontend tallentaa tokenin selaimen paikalliseen tallennustilaan ja liittää sen
suojattuihin backend-pyyntöihin otsakkeella
`Authorization: Bearer <token>`. Pyyntöihin sisältyvät myös evästeet, joten
backendin aiempaan HttpOnly-evästeautentikointiin perustuva toiminta säilyy.


## Tiimi

* **ghostinth3w1re95-cyber** — [GitHub-profiili](https://github.com/ghostinth3w1re95-cyber)
* **SamuelFizumSemere** — [GitHub-profiili](https://github.com/SamuelFizumSemere)
* **tanjavatka** — [GitHub-profiili](https://github.com/tanjavatka)
* **cofitabs** — [GitHub-profiili](https://github.com/cofitabs)


## Projektin tila

Sovellusta kehitetään aktiivisesti. README kuvaa nykyisiä frontendin
ominaisuuksia, teknologioita ja testien ajamista.

## Projektin julkaisu linkki
[AI-Meal-Planner](https://ai-meal-planner-darkmode.onrender.com/)

## Lisenssi

Tämä projekti on lisensoitu GNU General Public License v3.0 -lisenssillä.

Lisätietoja lisenssin ehdoista löytyy [LICENSE](LICENSE)-tiedostosta.
