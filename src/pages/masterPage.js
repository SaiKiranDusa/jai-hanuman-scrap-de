import wixLocationFrontend from 'wix-location-frontend';
import wixWindowFrontend from 'wix-window-frontend';
import { legacyRoutes } from 'public/legacyRoutes';

$w.onReady(function () {
    const copyright = $w('#text15');
    if (copyright && copyright.html) {
        copyright.html = copyright.html.replace(/\b20\d{2} by JH\b/, '2027 by JH');
    }

    if (wixWindowFrontend.rendering.env === 'browser') {
        const path = new URL(wixLocationFrontend.url).pathname.replace(/\/+$/, '').toLowerCase();
        const section = legacyRoutes[path];
        if (section) {
            wixLocationFrontend.to('/?section=' + section);
        }
    }
});
