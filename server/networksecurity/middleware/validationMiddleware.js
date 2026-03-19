/**
 * Validation Middleware
 * Validates request data for network security endpoints
 */

export const validateRequest = (validationType) => {
    return (req, res, next) => {
        try {
            switch (validationType) {
                case 'analyzePacket':
                    return validateAnalyzePacket(req, res, next);

                case 'blockIP':
                    return validateBlockIP(req, res, next);

                default:
                    return next();
            }
        } catch (error) {
            return res.status(400).json({
                success: false,
                message: 'Validation error',
                error: error.message
            });
        }
    };
};

/**
 * Validate Analyze Packet Request
 */
const validateAnalyzePacket = (req, res, next) => {
    const { packetData } = req.body;

    if (!packetData) {
        return res.status(400).json({
            success: false,
            message: 'packetData is required'
        });
    }

    if (typeof packetData !== 'object') {
        return res.status(400).json({
            success: false,
            message: 'packetData must be an object'
        });
    }

    // Required fields
    const requiredFields = ['source_ip', 'destination_ip'];
    const missingFields = requiredFields.filter(field => !packetData[field]);

    if (missingFields.length > 0) {
        return res.status(400).json({
            success: false,
            message: `Missing required fields: ${missingFields.join(', ')}`
        });
    }

    // Validate IP addresses
    const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;

    if (!ipRegex.test(packetData.source_ip)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid source_ip format'
        });
    }

    if (!ipRegex.test(packetData.destination_ip)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid destination_ip format'
        });
    }

    // Validate port if provided
    if (packetData.port !== undefined) {
        const port = parseInt(packetData.port);
        if (isNaN(port) || port < 0 || port > 65535) {
            return res.status(400).json({
                success: false,
                message: 'Invalid port number (must be 0-65535)'
            });
        }
    }

    next();
};

/**
 * Validate Block IP Request
 */
const validateBlockIP = (req, res, next) => {
    const { ip, duration } = req.body;

    if (!ip) {
        return res.status(400).json({
            success: false,
            message: 'IP address is required'
        });
    }

    // Validate IP format
    const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;
    if (!ipRegex.test(ip)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid IP address format'
        });
    }

    // Validate IP octets
    const octets = ip.split('.');
    const invalidOctet = octets.find(octet => {
        const num = parseInt(octet);
        return num < 0 || num > 255;
    });

    if (invalidOctet !== undefined) {
        return res.status(400).json({
            success: false,
            message: 'Invalid IP address (octets must be 0-255)'
        });
    }

    // Validate duration if provided
    if (duration !== undefined) {
        const dur = parseInt(duration);
        if (isNaN(dur) || dur < 60 || dur > 86400) {
            return res.status(400).json({
                success: false,
                message: 'Invalid duration (must be 60-86400 seconds)'
            });
        }
    }

    next();
};