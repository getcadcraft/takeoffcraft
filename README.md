<img src="screenshots/icon.svg" alt="" width="64" height="64">

# TakeoffCraft

Measure the drawings. Count the work. Price the job.

**[Website](https://getcadcraft.com/apps/takeoffcraft) | [Use it in your browser](https://getcadcraft.com/use/takeoffcraft) | [Download CadCraft Studio](https://getcadcraft.com/download#studio) | [Help and tutorials](https://getcadcraft.com/tutorials/takeoffcraft) | [News](https://getcadcraft.com/news) | [Suggest a feature](https://getcadcraft.com/suggest)**

[![TakeoffCraft 0.15.1](screenshots/paper.png)](https://getcadcraft.com/use/takeoffcraft)

<sub>TakeoffCraft 0.15.1 in the browser, dark theme. [A second view](screenshots/model.png).</sub>

TakeoffCraft is the quantity takeoff & estimating app in the [CadCraft](https://getcadcraft.com) family: Calibrated linear, area and count takeoff from PDF plans, with assemblies, cost columns and quantities that export.

## Try it in a minute

Nothing to install: it runs in the browser, and your files stay on your computer.

1. Open [getcadcraft.com/use/takeoffcraft](https://getcadcraft.com/use/takeoffcraft).
2. Click **Try a sample file** on the start screen to open a kitchen plan with a takeoff already made.
3. Read the length, count or area of each item and the **Job total** in the **Quantities** table at the bottom.

Want something to run? [EXAMPLES.md](EXAMPLES.md) has 3 examples with the file, the steps and what you should see ([kitchen job: quantities and job total](examples/takeoff-kitchen-bid/) is a good first one).

## Get it

CadCraft Studio carries all eight apps on the desktop. The browser edition is the same app as plain files for your own server.

| Platform | Status |
|---|---|
| [Browser](web/) | 0.15.1: `takeoffcraft-browser-edition-v0.15.1.zip` in [Releases](https://github.com/getcadcraft/takeoffcraft/releases), or build it from a clone ([BUILDING.md](BUILDING.md#the-browser-edition)) |
| Desktop: [Windows](windows/), [Linux](linux/) | In [CadCraft Studio 0.15.1](https://github.com/getcadcraft/studio/releases/tag/studio-v0.15.1) (installer, `.deb`, AppImage); not code-signed yet |
| [macOS](macos/) | In [CadCraft Studio 0.15.1](https://github.com/getcadcraft/studio/releases/tag/studio-v0.15.1) (universal disk image, signed and notarized by Apple) |
| [Android](android/) | The Studio APK, on the [download page](https://getcadcraft.com/download#studio) |
| [iPad](ios/) | From the App Store when it is released; not in the store yet |

## The rest of the family

TakeoffCraft is one of eight apps that share one desktop program, [CadCraft Studio](https://github.com/getcadcraft/studio): [CadCraft](https://github.com/getcadcraft/cadcraft), [BimCraft](https://github.com/getcadcraft/bimcraft), [ModelCraft](https://github.com/getcadcraft/modelcraft), [MarkupCraft](https://github.com/getcadcraft/markupcraft), [CivilCraft](https://github.com/getcadcraft/civilcraft), [DetailCraft](https://github.com/getcadcraft/detailcraft) and [PartCraft](https://github.com/getcadcraft/partcraft).

## Work on it

```sh
node devshell/serve.mjs     # Node 20.19 or newer, no packages; then open http://127.0.0.1:8000/
npm test                    # the app's tests; libraries are fetched by exact version
```

`app/` is the code in development (the same code on every platform; each release is a tag), `web/` `windows/` `linux/` `macos/` `ios/` `android/` hold what ships or builds it on each, `devshell/` runs it without the website (`devshell/README.md`), `tests/` and `fixtures/` are its tests and public sample files. How to contribute: [CONTRIBUTING.md](CONTRIBUTING.md); building from source: [BUILDING.md](BUILDING.md).

## License

Apache License 2.0 ([LICENSE](LICENSE), [NOTICE](NOTICE)). Libraries and their licenses: [THIRD_PARTY.md](THIRD_PARTY.md). Where the code comes from: [PROVENANCE.md](PROVENANCE.md). The names are trademarks; a fork must rename: [TRADEMARKS.md](TRADEMARKS.md).
