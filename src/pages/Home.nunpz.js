import wixLocationFrontend from 'wix-location-frontend';
import { pageForSection } from 'public/legacyRoutes';

$w.onReady(function () {
    // The old Editor component points to https://undefined. Collapse it
    // during server rendering as well as on the client until it is removed.
    const obsoleteFrame = $w('#html1');
    if (obsoleteFrame && !obsoleteFrame.collapsed) {
        obsoleteFrame.collapse();
    }

    const destination = pageForSection(wixLocationFrontend.query.section);
    if (destination) {
        $w('#scrapWebsiteEmbed').src = 'https://saikirandusa.github.io/jai-hanuman-scrap-de/' + destination;
    }
});
