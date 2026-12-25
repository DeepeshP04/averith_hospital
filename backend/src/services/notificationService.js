export function createNotificationService() {
  return {
    dispatch(event, payload) {
      if (process.env.NOTIFICATION_MODE === 'email' && process.env.EMAIL_PROVIDER) {
        // Email provider integration can be added here without pretending a delivery occurred.
        console.log(`Email notification queued for ${event}`, payload.email || '');
        return { queued: true };
      }
      return { queued: false, reason: 'Email notifications are not configured.' };
    }
  };
}
