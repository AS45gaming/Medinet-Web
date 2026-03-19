// utils/deviceInfo.js
import { parse } from 'user-agent';

export const getUserAgent = (userAgentString) => {
    if (!userAgentString) {
        return {
            browser: 'Unknown',
            os: 'Unknown',
            device: 'Unknown',
            isMobile: false,
            isTablet: false
        };
    }

    try {
        const parsed = parse(userAgentString);
        return {
            browser: parsed.browser.name || 'Unknown',
            os: parsed.os.name || 'Unknown',
            device: parsed.device.type || 'Desktop',
            isMobile: parsed.device.type === 'mobile',
            isTablet: parsed.device.type === 'tablet'
        };
    } catch (error) {
        console.warn('Error parsing user agent:', error);
        return {
            browser: 'Unknown',
            os: 'Unknown',
            device: 'Unknown',
            isMobile: false,
            isTablet: false
        };
    }
};

export const getDeviceInfo = (req) => {
    const userAgentString = req.headers['user-agent'] || '';
    const userAgent = getUserAgent(userAgentString);
    
    return {
        ip: req.ip || 
            req.connection?.remoteAddress || 
            req.socket?.remoteAddress || 
            req.headers['x-forwarded-for']?.split(',')[0] || 
            '0.0.0.0',
        userAgent: userAgentString,
        browser: userAgent.browser,
        os: userAgent.os,
        device: userAgent.device,
        isMobile: userAgent.isMobile,
        isTablet: userAgent.isTablet,
        platform: req.headers['sec-ch-ua-platform'] || userAgent.os,
        timestamp: new Date().toISOString()
    };
};

export default {
    getUserAgent,
    getDeviceInfo
};
