export const isActive = (startDate: Date | null, endDate: Date | null) => {
  if (startDate && endDate) {
    const nowISO = new Date().toISOString().split('T')[0];
    const startDateISO = new Date(startDate).toISOString().split('T')[0];
    const endDateISO = new Date(endDate).toISOString().split('T')[0];

    if (nowISO >= startDateISO && nowISO <= endDateISO) {
      return true;
    }
    return false;
  } else {
    return true;
  }
};
