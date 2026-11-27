# Mehre Arghavan Clinic — website

Static multi-page site (Persian, RTL) for مجموعه زیبایی مهرارغوان.

## Edit
- Contact info, hours, address: top of `build.js` (`site` object)
- Service texts: `src/services.js`
- Styles: `assets/css/style.css` · Scripts: `assets/js/main.js`

Rebuild the pages after editing `build.js` or `src/services.js`:

```
node build.js
```

## Images
Put photos in `assets/img/` with the exact names listed in `IMAGES.md`; placeholders are replaced automatically.

## Preview locally
```
python -m http.server 5510
```
then open http://localhost:5510

## Deploy
Upload everything except `src/`, `build.js`, `README.md` and `IMAGES.md` to any static host.
