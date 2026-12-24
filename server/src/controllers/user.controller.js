import { getUserProfile, updateMyProfile } from "../services/user.service.js";

export async function getUserProfileHandler(req, res, next) {
  try {
    const data = await getUserProfile(req.user, req.params.id);
    res.status(200).json({ data });
  } catch (err) {
    next(err);
  }
}

export async function updateMeHandler(req, res, next) {
  try {
    const data = await updateMyProfile(req.user, req.validatedBody);
    res.status(200).json({ data });
  } catch (err) {
    next(err);
  }
}
