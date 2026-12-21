let currentVideoTitle = 'thumbnail';


document.querySelectorAll('.resolutions button[data-res]').forEach(button => {
    button.addEventListener('click', function () {

        const resolution = this.getAttribute('data-res');
        const link = document.getElementById('youtube-link').value.trim();

        try {

            if (!link) {
                alert('Please enter a YouTube video URL.');
                return;
            }

            const videoId = extractVideoId(link);

            if (!videoId) {
                alert('Please enter a valid YouTube video URL.');
                return;
            }

            const thumbnailUrl =
                `https://img.youtube.com/vi/${videoId}/${resolution}.jpg`;

            /*
             * Get YouTube video title
             */
            getVideoTitle(videoId);

            /*
             * Show active resolution badge
             */
            let badgeText = 'HD (1280 × 720) – Recommended';

            if (resolution === 'sddefault') {
                badgeText = 'SD (640 × 480)';
            } else if (resolution === 'hqdefault') {
                badgeText = 'HQ (480 × 360)';
            } else if (resolution === 'mqdefault') {
                badgeText = 'MQ (320 × 180)';
            } else if (resolution === 'default') {
                badgeText = 'LOW (120 × 90)';
            }

            displayImage(thumbnailUrl, badgeText, resolution);

        } catch (error) {

            console.error('Thumbnail error:', error);
            alert('Something went wrong. Please check the YouTube URL and try again.');

        }
    });
});



/*
 * Get YouTube video title
 */
function getVideoTitle(videoId) {

    const oEmbedUrl =
        `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`;

    fetch(oEmbedUrl)
        .then(response => {

            if (!response.ok) {
                throw new Error('Unable to get video title.');
            }

            return response.json();

        })
        .then(data => {

            if (data.title) {
                currentVideoTitle = data.title;
            }

        })
        .catch(error => {

            console.error('Video title error:', error);

            /*
             * Keep safe fallback filename
             */
            currentVideoTitle = 'thumbnail';

        });
}


/*
 * Display image and active button badge
 */

function displayImage(imageUrl, badgeText, resolution) {

    const preview = document.getElementById('thumbnail-preview');
    const downloadIcon = document.getElementById('download-icon');
    const badge = document.getElementById('thumbnail-badge');
    const loader = document.getElementById('thumbnail-loading');
    const unavailableMessage = document.getElementById('thumbnail-unavailable');

    const resolutionNames = {
        maxresdefault: 'HD (1280 × 720)',
        sddefault: 'SD (640 × 480)',
        hqdefault: 'HQ (480 × 360)',
        mqdefault: 'MQ (320 × 180)',
        default: 'LOW (120 × 90)'
    };

    const selectedResolution = resolutionNames[resolution] || badgeText;

    loader.style.display = 'block';
    preview.style.display = 'none';
    badge.style.display = 'none';
    downloadIcon.style.display = 'none';
    unavailableMessage.style.display = 'none';

    preview.onload = () => {

        loader.style.display = 'none';

        // Allow the actual LOW thumbnail (120 × 90).
        // Other resolutions must be larger than 120 pixels.
        if (resolution !== 'default' && preview.naturalWidth <= 120) {

            preview.style.display = 'none';
            badge.style.display = 'none';
            downloadIcon.style.display = 'none';

            unavailableMessage.textContent =
                `This video doesn't have a ${selectedResolution} thumbnail. Click on another resolution button.`;

            unavailableMessage.style.display = 'block';
            return;
        }

        unavailableMessage.style.display = 'none';
        preview.style.display = 'block';
        badge.textContent = badgeText;
        badge.style.display = 'block';
        downloadIcon.style.display = 'flex';

    };

    preview.onerror = () => {

        loader.style.display = 'none';
        preview.style.display = 'none';
        badge.style.display = 'none';
        downloadIcon.style.display = 'none';

        unavailableMessage.textContent =
            `This video doesn't have a ${selectedResolution} thumbnail. Click on another resolution button.`;

        unavailableMessage.style.display = 'block';

    };

    preview.src = imageUrl;

    downloadIcon.onclick = () => downloadImage(imageUrl);

    document.querySelector('.output').style.display = 'block';
}



/*
 * Download image
 */
function downloadImage(url) {

    fetch(url)
        .then(response => {

            if (!response.ok) {
                throw new Error('Image download failed.');
            }

            return response.blob();

        })
        .then(blob => {

            const anchor = document.createElement('a');

            anchor.href = URL.createObjectURL(blob);

            /*
             * Create safe filename from YouTube title
             */
            const safeTitle = sanitizeFilename(currentVideoTitle);

            anchor.download = `${safeTitle}.jpg`;

            document.body.appendChild(anchor);

            anchor.click();

            document.body.removeChild(anchor);

            /*
             * Clean up object URL
             */
            URL.revokeObjectURL(anchor.href);

        })
        .catch(error => {

            console.error('Download error:', error);
            alert('Unable to download the image. Please try again.');

        });
}


/*
 * Remove characters that are not safe in filenames
 */
function sanitizeFilename(filename) {

    return filename
        .replace(/[<>:"/\\|?*\x00-\x1F]/g, '')
        .replace(/\s+/g, ' ')
        .trim()
        .substring(0, 200) || 'thumbnail';
}


/*
 * Extract YouTube video ID
 */
function extractVideoId(url) {

    const regex =
        /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([\w-]{11})/;

    const match = url.match(regex);

    return match ? match[1] : null;
}
  
  /*
 * Thumbnail full-screen preview
 */
const thumbnailPreview = document.getElementById('thumbnail-preview');
const thumbnailLightbox = document.getElementById('thumbnail-lightbox');
const lightboxImage = document.getElementById('lightbox-image');
const lightboxClose = document.getElementById('thumbnail-lightbox-close');


thumbnailPreview.addEventListener('click', function () {

    if (!this.src) {
        return;
    }

    lightboxImage.src = this.src;

    thumbnailLightbox.style.display = 'flex';

    document.body.style.overflow = 'hidden';
});


/*
 * Close preview using X button
 */
lightboxClose.addEventListener('click', function (event) {

    event.stopPropagation();

    closeThumbnailLightbox();

});


/*
 * Close preview when clicking outside image
 */
thumbnailLightbox.addEventListener('click', function (event) {

    if (event.target === thumbnailLightbox) {
        closeThumbnailLightbox();
    }

});


/*
 * Prevent image click from closing preview
 */
lightboxImage.addEventListener('click', function (event) {

    event.stopPropagation();

});


/*
 * Close preview with Escape key
 */
document.addEventListener('keydown', function (event) {

    if (event.key === 'Escape') {
        closeThumbnailLightbox();
    }

});


/*
 * Close thumbnail lightbox
 */
function closeThumbnailLightbox() {

    thumbnailLightbox.style.display = 'none';

    lightboxImage.src = '';

    document.body.style.overflow = '';

}
})();
