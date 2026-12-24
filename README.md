# SpecTree

**Find a molecule by asking better questions.**

SpecTree turns spectral evidence into a sequence of questions. Each answer changes which compounds fit best, and the model chooses what to ask next. An orangutan climbs a jungle tree as the library narrows: the forest floor is the whole library, and the clouds are a confident match. You can try a guided climb without knowing chemistry, practice on a stored example, or answer questions using your own spectra.

<img src="docs/images/home-preview.png" alt="SpecTree start screen: the title beside a jungle tree, with buttons to start the climb, see the introduction or read more" width="680">

## Start with the guided example

Open the website, press **Start the climb** and pick a gibbon or an orangutan. Then press **Guided Climb**. To see how the method works first, press **Introduction** and scroll up the tree: the landing page first explains what spectroscopy is, then walks through caffeine's mass spectrum, infrared spectrum, carbon NMR and proton NMR with their key features numbered, and then shows how SpecTree turns those clues into questions. The example supplies caffeine's stored answers, so you can follow along by clicking the marked answer. Watch the climber rise as the candidates narrow, then see the resulting molecular structure. No account or API key is needed.

The info buttons beside **Pick your climber** and **Pick your orangutan** explain the choices. **More Info** goes underground to the project's story and to a pop-up that describes the real Orangutan Jungle School, states that SpecTree is not affiliated with it, and links to the BOS Foundation's donation page.

For local use, install Node.js, open a terminal in this folder, and run:

```sh
node serve.cjs
```

Open **http://127.0.0.1:8790/**. Keep the terminal open while using the viewer. You can also serve the folder with `python -m http.server 8790 --bind 127.0.0.1`.

Opening the HTML file directly will not work: the model and worker need HTTP. After the folder is downloaded, the app works locally without an internet connection; its libraries and data are included.

## What you can do

| View | What it is for |
| --- | --- |
| Guided Climb | Follow a complete identification with supplied answers. Start here if spectroscopy is new to you. |
| Practice | Read a stored simulated example and choose the answers yourself. Its spectra are shown above the questions. |
| Use your own data | Answer from your own spectra. Click an answer to go to the next question, and use Back to revise it. |
| Full path (`v7_map/paths.html`) | Pan and zoom through the 360-degree decision tree. Linked from the result of an example climb. |

## Gibbon or orangutan

The landing page asks who should climb, and the climber stays the same until the climb is over. Both read the same questions and answers.

- **Orangutan:** every compound keeps a probability, updated after each answer with Bayes' rule and the model's misreading rates. Nothing is ruled out for good, so earlier suspects can come back. This is the original v7 model.
- **Gibbon:** no probabilities. Each answer rules out, for good, every compound that would give it less than 15% as often as the best-fitting kind of compound. The last one standing is the answer.

On 336 random library compounds with the stored simulated readings, the gibbon averaged 11.3 questions and named the right compound 58% of the time. The orangutan averaged 21.5 questions and was right 97% of the time. Real spectra may behave differently.

The climber's height is `1 - ln(Neff) / ln(N)`, where `Neff` is the effective number of candidates (the exponential of the entropy of the model's probabilities) and `N` is the library size. The climber slips when an answer makes the model less sure, climbs down on Back, and reaches the clouds only when the model stops with confidence. The climbers are original drawings named after students of the Orangutan Jungle School. The real photos in `landing/photos/` are © BOS Foundation and are not covered by any permission to reuse this repository.

Own-data mode accepts your observations through questions. It does not import raw instrument files. The built-in measurements are simulated noisy test readings; their identity can be revealed while practicing.

## Full model, in your browser

- **105,328 compounds**, all scored after every answer.
- **645 questions** across mass spectrometry, infrared, proton NMR, and carbon NMR.
- **1,524,318 decision states** in the complete stored-reading tree.
- **106 data chunks**, loaded as needed for individual examples.
- No backend inference service, account, or secret key.

The next question is selected by information gain over the leading 256 candidates. The model stops when its leading probability reaches 99.9%, after 60 answers, or when no useful next question remains. A confidence threshold is a stopping rule, not a measured identification-accuracy claim.

The tree combines identical ordered question-and-answer histories for every compound's stored reading. Thousands of nodes are drawn at once; expanding branches reveals more. All readings stay represented even when their branches are collapsed. The tree is not every hypothetical answer sequence.

## Reproducibility and limitations

Run the release check before sharing or deploying:

```sh
node scripts/verify-release.cjs .
```

It checks every packaged file against its manifest, the model and tree hashes, all 106 chunks and 105,328 readings, and internal page links. This confirms package completeness and consistency. Browser interaction checks and scientific validation are separate.

Local browser checks on December 7, 2026 covered the jungle start screen, the guided caffeine climb through all 17 answers (also with reduced motion and by keyboard), a run with a slip, Back, and a 390-pixel phone layout. Earlier checks on November 4, 2026 covered the guided caffeine example through all 17 answers, Back in a manual session, and the 320-pixel mobile layout. Map keyboard checks remain pending; this is not a complete accessibility audit.

The library is derived from PubChemLite. Model probabilities are not experimentally calibrated accuracy. The source compound may differ from the model's leading candidate, and a real sample may be absent from the library. IR examples are categorical band observations rather than a continuous FTIR spectrum; NMR plots show signal centers with tables of the supplied details.

## For developers

The release is plain HTML, CSS, and JavaScript. [Cytoscape.js](https://js.cytoscape.org/) draws the flat view of the full decision tree and [Three.js](https://threejs.org/) the 3D one; [SmilesDrawer](https://github.com/reymond-group/smilesDrawer) draws molecular structures. Web Workers run identification and trace calculations. There is no install or build step for this prepared release.

- [Architecture and source map](docs/ARCHITECTURE.md)
- [Data provenance and limits](docs/DATA.md)
- [Third-party notices](docs/THIRD_PARTY.md)
- [Publishing and launch notes](docs/LAUNCH.md)

The included **Publish SpecTree** workflow runs only when manually started. Configure GitHub Pages to use **GitHub Actions**, then run the workflow after reviewing the release. See [GitHub's custom Pages workflow guide](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

Built by Gavin Moore. See the third-party notices before redistributing included code or data; this repository does not grant a blanket license over the complete data collection.
