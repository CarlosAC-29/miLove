import { Router } from "express";
import { asyncHandler } from "../../shared/middlewares/async-handler.js";
import { authMiddleware } from "../../shared/middlewares/auth-middleware.js";
import { recapsController } from "./recaps.controller.js";

const router = Router();

router.use(authMiddleware);
router.get("/", asyncHandler(recapsController.list));

export const recapsRoutes = router;
