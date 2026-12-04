// API Reference: https://www.wix.com/velo/reference/api-overview/introduction
// “Hello, World!” Example: https://learn-code.wix.com/en/article/hello-world

$w.onReady(function () {
    const websiteEmbed = $w('#scrapWebsiteEmbed');

    websiteEmbed.onMessage((event) => {
        const message = event.data;
        if (
            !message ||
            typeof message !== 'object' ||
            message.type !== 'scrap-website-height' ||
            typeof message.height !== 'number' ||
            !Number.isFinite(message.height) ||
            message.height <= 0
        ) {
            return;
        }

        websiteEmbed.height = Math.min(Math.ceil(message.height), 16000);
    });
});
