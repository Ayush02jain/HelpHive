import {
  adminListOpenErrands,
  adminCancelErrand,
} from "../services/errand.service.js";

export async function adminListErrandsHandler(req, res, next) {
  try {
    const result = await adminListOpenErrands(req.user, req.validatedQuery);
    res.status(200).json({ data: result.items, meta: result.meta });
  } catch (err) {
    next(err);
  }
}

export async function adminCancelErrandHandler(req, res, next) {
  try {
    const data = await adminCancelErrand(
      req.user,
      req.params.id,
      req.validatedBody.reason,
      req.app.locals.socketPublisher
    );
    res.status(200).json({ data });
  } catch (err) {
    next(err);
  }
}
