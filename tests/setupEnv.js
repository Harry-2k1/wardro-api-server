process.env.NODE_ENV = 'test';
process.env.LOG_LEVEL = 'silent';
process.env.OTP_PROVIDER = 'console';
process.env.JWT_ACCESS_SECRET ||= 'test-access-secret-0123456789-abcdefghijkl';
process.env.JWT_REFRESH_SECRET ||= 'test-refresh-secret-0123456789-abcdefghijk';
process.env.RAZORPAY_KEY_ID = '';
process.env.RAZORPAY_KEY_SECRET = '';
process.env.CLOUDINARY_CLOUD_NAME = '';
// Unit tests never connect; integration tests get the real URI from globalSetup.
process.env.MONGO_URI ||= 'mongodb://127.0.0.1:1/unused';

// Seed and OTP console output would drown the test report.
console.info = () => {};
