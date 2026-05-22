import { Router, type IRouter } from "express";
import healthRouter from "./health";
import propertiesRouter from "./properties";
import inquiriesRouter from "./inquiries";
import authRouter from "./auth";
import adminPropertiesRouter from "./admin/properties";
import adminInquiriesRouter from "./admin/inquiries";
import adminDashboardRouter from "./admin/dashboard";
import adminUploadRouter from "./admin/upload";
import adminSettingsRouter from "./admin/settings";

const router: IRouter = Router();

router.use(healthRouter);
router.use(propertiesRouter);
router.use(inquiriesRouter);
router.use(authRouter);
router.use(adminPropertiesRouter);
router.use(adminInquiriesRouter);
router.use(adminDashboardRouter);
router.use(adminUploadRouter);
router.use(adminSettingsRouter);

export default router;
