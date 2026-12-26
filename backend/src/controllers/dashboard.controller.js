import * as dashboardService from '../services/dashboard.service.js';

export const resumen = async (req, res) => {
  res.json(await dashboardService.resumen());
};
