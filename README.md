# Meal Planner – Frontend

[![Frontend CI](https://github.com/HH-DarkMode/Meal-Planner-Frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/HH-DarkMode/Meal-Planner-Frontend/actions/workflows/ci.yml)

Meal Planner on web-sovellus, jonka tarkoituksena on auttaa käyttäjiä suunnittelemaan aterioita, seuraamaan ravitsemustavoitteita ja löytämään henkilökohtaisiin tavoitteisiin sopivia reseptejä.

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

## Backlog

Projektin tehtävät ja backlog löytyvät [GitHub Projects -backlogista](https://github.com/orgs/HH-DarkMode/projects).

## Tuotantoympäristö

* **Frontend:** [Meal Planner](https://ai-meal-planner-darkmode.onrender.com/)
* **Backend:** [Meal Planner backend](https://meal-planner-backend-git-darkmode-aimealplanner.2.rahtiapp.fi)

## Swagger-dokumentaatio

REST API:n Swagger-dokumentaatio: [Swagger UI](https://meal-planner-backend-git-darkmode-aimealplanner.2.rahtiapp.fi/swagger-ui/index.html)

## Toteutusteknologiat

* **React** käyttöliittymän toteutukseen
* **TypeScript** sovelluslogiikan ja komponenttien tyypitykseen
* **Vite** kehitys- ja build-työkalu
* **CSS** sovelluksen tyylittelyyn
* REST API
* **Axios** ja **Fetch API** backend-kommunikaatioon
* **React 19**
* **React Calendar** kalenterinäkymään

Backendin lähdekoodi on [Meal-Planner-Backend-repositoriossa](https://github.com/HH-DarkMode/Meal-Planner-Backend).

## Automatisoidut testit

Frontendin automatisoidut testit:

* **Vitest-yksikkötestit** API-apufunktioille ja sovelluslogiikalle
* **Playwright E2E-testit** selaimen käyttövirtoihin, kuten kirjautumiseen, istunnon päättymiseen ja profiilin avaamiseen

Testit kattavat muun muassa API-apufunktioita, ruokaviikkojen logiikkaa, kalenteria, autentikointia, suosikkeja ja käyttäjäprofiilia.

## Tekniset käyttöohjeet

Vaatii Node.js:n ja npm:n.

```powershell
npm install
npm run dev
```

Kehitysympäristön backend-osoite asetetaan tiedostossa `.env` muuttujalla `VITE_BACKEND_URL`. Tuotantoympäristön asetukset ovat tiedostossa `.env.production`.

Suorita testit, build ja lint-tyylitarkistus:

```powershell
npm test
npm test -- --coverage
npm run test:e2e
npm run build
npm run lint
```

Molempien testitasojen ajaminen on määritetty myös GitHub Actions -CI-workflow'hun push- ja pull request -tapahtumille `main`-haaraan.

Coverage-mittaus 28.11.2026 (frontend- ja backend-luvut ovat erillisiä):

| Testikokonaisuus | Testejä | Rivikattavuus | Haaraumakattavuus |
|---|---:|---:|---:|
| Frontend Vitest | 73 | 89,26 % | 85,50 % |
| Backend JaCoCo | 78 | 80,44 % | 76,11 % |

Backend-testit ja coverage-raportti ajetaan backend-repositoriossa:

```powershell
.\mvnw.cmd test
.\mvnw.cmd org.jacoco:jacoco-maven-plugin:0.8.14:prepare-agent test org.jacoco:jacoco-maven-plugin:0.8.14:report
```

Mittaus ei kata E2E-testejä koodikattavuuslukuihin. Nykyiset testit menevät
läpi: 73 Vitest-testiä, 13 Playwright-testiä ja 78 backend-testiä.

## Tietomallin kuvaus

Sovelluksen keskeiset tietomallin kokonaisuudet ovat käyttäjä, profiili, ateriasuunnitelma, resepti ja suosikkiresepti.

```mermaid
erDiagram
    USER ||--|| PROFILE : has
    USER ||--o{ MEAL_PLAN : creates
    MEAL_PLAN ||--|{ MEAL : contains
    RECIPE ||--o{ MEAL : is_used_in
    USER ||--o{ FAVOURITE : saves
    FAVOURITE }o--|| RECIPE : references

    USER {
        int id PK
        string username
        string password
    }
    PROFILE {
        int id PK
        int userId FK
        float weight
        float height
        string gender
        string goal
        string diets
        int calories
        int protein
        int fat
        int carbs
    }
    MEAL_PLAN {
        int id PK
        int userId FK
        date weekStart
    }
    MEAL {
        int id PK
        int mealPlanId FK
        int recipeId FK
        date date
        string mealType
    }
    RECIPE {
        int id PK
        string name
        string url
        int caloriesPerServing
        int proteinPerServing
        int fatPerServing
        int carbsPerServing
    }
    FAVOURITE {
        int id PK
        int userId FK
        int recipeId FK
    }
```

## Lisenssi

Tämä projekti on lisensoitu GNU General Public License v3.0 -lisenssillä.

Lisätietoja lisenssin ehdoista löytyy [LICENSE](LICENSE)-tiedostosta.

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
