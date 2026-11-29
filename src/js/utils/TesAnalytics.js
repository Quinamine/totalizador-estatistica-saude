const MEASUREMENT_ID = 'GTM-K7FTZMHM';

function sanitizeParams(params = {}) {
    const clean = {};
    for (const [key, value] of Object.entries(params)) {
        if (value === undefined || value === null) continue;
        clean[key] = typeof value === 'string' ? value.slice(0, 80) : value;
    }
    return clean;
}

function sendEvent(name, params = {}) {
    try {
        if (!MEASUREMENT_ID) return;
        if (!name || typeof name !== 'string') return;
        if (typeof window === 'undefined') return;

        const cleanParams = sanitizeParams(params);

        if (typeof window.gtag === 'function') {
            window.gtag('event', name, cleanParams);
        } else if (Array.isArray(window.dataLayer)) {
            window.dataLayer.push({
                event: name,
                ...cleanParams,
            });
        }
    } catch {
        // Falha silenciosa
    }
}

export const TesAnalytics = {
    trackPageRendered(pageId) {
        if (!pageId) return;
        sendEvent('tes_page_rendered', {
            page_id: pageId,
        });
    },

    trackPageExport(pageId) {
        if (!pageId) return;
        sendEvent('tes_page_export', {
            page_id: pageId,
        });
    },

    trackAutoZero(pageId) {
        if (!pageId) return;
        sendEvent('tes_auto_zero_applied', {
            page_id: pageId,
        });
    },

    trackMedicineFilterOpen(pageId) {
        sendEvent('tes_medicine_filter_open', pageId ? { page_id: pageId } : {});
    },

    trackPageLoadError(pageId, errorCode = 'load_error') {
        sendEvent('tes_page_load_error', {
            ...(pageId ? { page_id: pageId } : {}),
            error_code: errorCode,
        });
    },

    trackPortalShare(pageId) {
        if (!pageId) return;
        sendEvent('tes_portal_share', {
            page_id: pageId,
        });
    },
};

