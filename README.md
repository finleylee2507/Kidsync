## Kidsync

### Refactor development: local Firebase only

The refactor branch defaults to `demo-kidsync` on local Auth (9099), Realtime Database (9000), and Storage (9199) emulators. It does not use the historical team project by default. Keep live mode disabled during development.

Start the local services in one terminal (Node 18+ and Java 11+; verified here with Node 22 / Java 17):

```sh
npx --yes --registry=https://registry.npmjs.org firebase-tools@13.35.1 emulators:start --project demo-kidsync --only auth,database,storage --config firebase.emulators.json
```

No CLI login is required for this demo setup; do not switch the command to a real project in response to the authentication warning.

Then use another terminal:

```sh
npm run dev
npm test
npm run test:integration
```

`npm test` uses mocked cloud boundaries and does not require running emulators. Integration tests use fictional accounts/files, clean up their own fixtures, and restore local rules. The baseline fixtures deliberately reproduce current rule weaknesses and blocked database writes; they are **not production authorization rules**. The positive compatibility test temporarily uses writable local-only rules.

Do not deploy these fixtures, use real personal data, or run against the old shared project. Deployment configuration is unchanged. Live mode requires explicit opt-in and validated portfolio configuration; it is not exercised by these tests. The current React refactor separates session/routing, route pages and feature UI. Further design work is planned; server authorization and scoped data access remain separate work.


### Frontend structure

- `src/pages`: route screens, data readiness, navigation and cross-feature composition.
- `src/routes`: URL definitions, protected routes and path builders.
- `src/context`: the global session provider.
- `src/components`: reusable feedback UI and application layout/navigation.
- `src/features`: auth, account, dependents, sharing and care UI/hooks/business models.
- `src/services/firebase`: the single Firebase I/O boundary; no per-feature service folders.
- `src/hooks` and `src/utils`: app-wide reusable hooks and generic pure helpers.
- `src/config`: validated Firebase environment/emulator configuration.
- `src/assets` and `src/styles`: original images and global styles; component CSS stays with its owner.

`src/main.jsx` starts the app. `App.jsx` composes the session, router and one notification host. There are no old component forwarding files or Firebase utility facade. Tests live in a `tests/` folder beside their owners, with shared test-only fixtures in `src/tests`.

Profiles can be opened directly at `/dependents/:dependentId`, edited at `/dependents/:dependentId/edit`, and viewed by caretakers at `/clients/:dependentId`. These pages resolve current records and grants; old snapshot links redirect to ID routes. UI permission checks are not server authorization.

For portfolio changes, finish the feature, verify the flow in Playwright, then add focused tests. Browser probes use fictional data with external requests blocked. Mocked browser checks do not prove real-provider behavior or database persistence.

<!-- TABLE OF CONTENTS -->
<details>
  <summary>Table of Contents</summary>
  <ol>
    <li>
      <a href="#about-the-project">About The Project</a>
      <ul>
        <li><a href="#built-with">Built With</a></li>
      </ul>
    </li>

<li>
<a href="#demo">Demo</a>
</li>
    <li>
      <a href="#getting-started">Getting Started</a>
      <ul>
        <li><a href="#prerequisites">Prerequisites</a></li>
      </ul>
    </li>
    <li><a href="#usage">Usage</a></li>
    <li><a href="#roadmap">Roadmap</a></li>
    <li><a href="#known-bugs">Known Bugs</a></li>
    <li><a href="#contributing">Contributing</a></li>
    <li><a href="#contact">Developers</a></li>
    <li><a href="#acknowledgments">Acknowledgments</a></li>
  </ol>
</details>

<!-- ABOUT THE PROJECT -->

## About The Project

![Kidsync Landing Page](src/assets/images/landing_page.png)

Kidsync is an information sharing app that bridges the communication gap between co-parents, caretakers, and babysitters
to ensure that all parties have the most complete information about their children at all times.

As a parent, Kidsync enables you to:

- Stay updated about changes to your child’s schedule in real-time.
- Enable your friends and family to care for your children with all the information they will need upfront.
- If in an emergency, have all of the information easily accessible for emergency professionals to administer the best
  care.
- Spend less time searching and making duplicates of documents like insurance cards, vaccination records, etc.

<p align="right">(<a href="#kidsync">back to top</a>)</p>

### Built With

- [![React][react.js]][react-url]
- [![Mantine][mantine.js]][mantine-url]
- [![Firebase][firebase.js]][Firebase-url]

<p align="right">(<a href="#kidsync">back to top</a>)</p>

<!-- GETTING STARTED -->

## Demo

The original team demo is historical and off limits for this refactor. Do not create accounts or upload personal data there. Use the local fictional-data setup above.

Alternatively, you can watch a quick video demo of the app below.

(demo video coming soon...)

Note that this app was developed in a short timeframe of 3 weeks and may still contain some bugs. If you encounter any
issues, please feel free to report them in the Issues section of our GitHub repository.

## Getting Started

The following section outlines the steps for building and running KidSync. Firstly, clone the repository to your local
directory.

### Prerequisites

It is important to note that this project requires Node Package Manager (npm) to be installed on your system. If you do
not have it installed, you can follow the following commands:

- To download the latest version of npm, on the command line, run the following command
  ```sh
  npm install
  ```

- To see if you already have Node.js and npm installed and check the installed version, run the following commands:
  ```sh
  node -v
  npm -v
  ```

Refer to this link for detailed installation
instructions: <a href="https://docs.npmjs.com/downloading-and-installing-node-js-and-npm">Downloading and installing
Node.js and npm</a>.

Follow the local Firebase commands at the top of this README. No Firebase account, CLI login, project initialization or deployment is needed for the demo.

### Run

To run the project, execute the following command:

- npm
  ```sh
  npm run dev
  ```

Upon running the command, you will be prompted with a localhost URL, which can be opened in any browser to access the
project.

<!-- USAGE EXAMPLES -->

## Usage

After creating an account, users can enter their dependent's information by clicking on the 'Add Dependent' button.

After creating their dependent, users can share access to their dependent's information with another account. They can
select which sections of information will be available to the caretaker.

Caretakers can view their dependent's information in the app and select when the child is physically with them.

When the caretaker is no longer responsible for the dependent, the original caretaker can revoke the caretaker's access
to the information.

<p align="right">(<a href="#kidsync">back to top</a>)</p>

<!-- ROADMAP -->

## Roadmap

- [ ] Add support for sharing information to caretakers without account
- [ ] Add automated limited-time access to information for caretakers
- [ ] Add task list for caretakers to check off items

<p align="right">(<a href="#kidsync">back to top</a>)</p>

## Known limits

- Whole-table reads and UI-hidden sections are not secure sharing; production authorization needs separate work.
- Mirrored relationship writes are sequential, not atomic; a failed second write can require a retry.
- File paths are not yet scoped per owner; storage access/revocation needs separate work.
- Google-provider browser behavior has not been verified against a live provider.
- The build still reports a large JavaScript chunk.

<!-- CONTRIBUTING -->

## Contributing

Contributions are what make the open source community such an amazing place to learn, inspire, and create. Any
contributions you make are **greatly appreciated**.

If you have a suggestion that would make this better, please fork the repo and create a pull request. You can also
simply open an issue with the tag "enhancement".
Don't forget to give the project a star! Thanks again!

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

<p align="right">(<a href="#kidsync">back to top</a>)</p>


<!-- DEVELOPERS -->

## Developers

- Vedant Apte
- Finley Li
- Hongle Che
- Rawan Mohamed
- Shiyuan Duan
- Elina Rawat
- Evan Waite
- Vincent Wei



<p align="right">(<a href="#kidsync">back to top</a>)</p>

<!-- ACKNOWLEDGMENTS -->

## Acknowledgments

A special shoutout to the following resources/libraries that have been instrumental in the development of this project:

- [Mantine UI](https://mantine.dev/)
- [Font Awesome](https://fontawesome.com)
- [Tabler Icons for React](https://tabler-icons-react.vercel.app/)

<p align="right">(<a href="#kidsync">back to top</a>)</p>

<!-- MARKDOWN LINKS & IMAGES -->
<!-- https://www.markdownguide.org/basic-syntax/#reference-style-links -->

[contributors-shield]: https://img.shields.io/github/contributors/othneildrew/Best-README-Template.svg?style=for-the-badge

[contributors-url]: https://github.com/othneildrew/Best-README-Template/graphs/contributors

[forks-shield]: https://img.shields.io/github/forks/othneildrew/Best-README-Template.svg?style=for-the-badge

[forks-url]: https://github.com/othneildrew/Best-README-Template/network/members

[stars-shield]: https://img.shields.io/github/stars/othneildrew/Best-README-Template.svg?style=for-the-badge

[stars-url]: https://github.com/othneildrew/Best-README-Template/stargazers

[issues-shield]: https://img.shields.io/github/issues/othneildrew/Best-README-Template.svg?style=for-the-badge

[issues-url]: https://github.com/othneildrew/Best-README-Template/issues

[license-shield]: https://img.shields.io/github/license/othneildrew/Best-README-Template.svg?style=for-the-badge

[license-url]: https://github.com/othneildrew/Best-README-Template/blob/master/LICENSE.txt

[linkedin-shield]: https://img.shields.io/badge/-LinkedIn-black.svg?style=for-the-badge&logo=linkedin&colorB=555

[linkedin-url]: https://linkedin.com/in/othneildrew

[product-screenshot]: images/screenshot.png

[next.js]: https://img.shields.io/badge/next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white

[next-url]: https://nextjs.org/

[react.js]: https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB

[react-url]: https://reactjs.org/

[mantine-url]: https://mantine.dev/

[mantine.js]: https://img.shields.io/badge/-Mantine-blue

[vue.js]: https://img.shields.io/badge/Vue.js-35495E?style=for-the-badge&logo=vuedotjs&logoColor=4FC08D

[vue-url]: https://vuejs.org/

[angular.io]: https://img.shields.io/badge/Angular-DD0031?style=for-the-badge&logo=angular&logoColor=white

[angular-url]: https://angular.io/

[svelte.dev]: https://img.shields.io/badge/Svelte-4A4A55?style=for-the-badge&logo=svelte&logoColor=FF3E00

[svelte-url]: https://svelte.dev/

[laravel.com]: https://img.shields.io/badge/Laravel-FF2D20?style=for-the-badge&logo=laravel&logoColor=white

[laravel-url]: https://laravel.com

[bootstrap.com]: https://img.shields.io/badge/Bootstrap-563D7C?style=for-the-badge&logo=bootstrap&logoColor=white

[bootstrap-url]: https://getbootstrap.com

[jquery.com]: https://img.shields.io/badge/jQuery-0769AD?style=for-the-badge&logo=jquery&logoColor=white

[jquery-url]: https://jquery.com

[firebase.js]: https://img.shields.io/badge/-Firebase-red

[firebase-url]: https://firebase.google.com/?gclid=Cj0KCQjwk7ugBhDIARIsAGuvgPaXztBG1WOHMVisbV3i18VWTbtCzTxjGAoxienTAk6auK9SXV35mzgaAsCdEALw_wcB&gclsrc=aw.ds
