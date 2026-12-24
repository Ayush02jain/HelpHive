import * as errandService from "../services/errand.service.js";
import * as reviewService from "../services/review.service.js";

export async function listBoardHandler(req, res, next) {
  try {
    const result = await errandService.listBoardErrands(
      req.user,
      req.validatedQuery
    );
    res.status(200).json({ data: result.items, meta: result.meta });
  } catch (err) {
    next(err);
  }
}

export async function searchNearbyHandler(req, res, next) {
  try {
    const result = await errandService.searchNearbyErrands(
      req.user,
      req.validatedBody
    );
    res.status(200).json({ data: result.items, meta: result.meta });
  } catch (err) {
    next(err);
  }
}

export async function listMineHandler(req, res, next) {
  try {
    const result = await errandService.listMyErrands(
      req.user,
      req.validatedQuery
    );
    res.status(200).json({ data: result.items, meta: result.meta });
  } catch (err) {
    next(err);
  }
}

export async function createErrandHandler(req, res, next) {
  try {
    const data = await errandService.createErrand(
      req.user,
      req.validatedBody,
      req.app.locals.socketPublisher
    );
    res.status(201).json({ data });
  } catch (err) {
    next(err);
  }
}

export async function getErrandDetailHandler(req, res, next) {
  try {
    const data = await errandService.getErrandDetail(req.user, req.params.id);
    res.status(200).json({ data });
  } catch (err) {
    next(err);
  }
}

export async function editErrandHandler(req, res, next) {
  try {
    const data = await errandService.editErrand(
      req.user,
      req.params.id,
      req.validatedBody,
      req.app.locals.socketPublisher
    );
    res.status(200).json({ data });
  } catch (err) {
    next(err);
  }
}

export async function acceptErrandHandler(req, res, next) {
  try {
    const data = await errandService.acceptErrand(
      req.user,
      req.params.id,
      req.app.locals.socketPublisher
    );
    res.status(200).json({ data });
  } catch (err) {
    next(err);
  }
}

export async function releaseErrandHandler(req, res, next) {
  try {
    const data = await errandService.releaseErrand(
      req.user,
      req.params.id,
      req.app.locals.socketPublisher
    );
    res.status(200).json({ data });
  } catch (err) {
    next(err);
  }
}

export async function markDoneHandler(req, res, next) {
  try {
    const data = await errandService.markDoneErrand(
      req.user,
      req.params.id,
      req.app.locals.socketPublisher
    );
    res.status(200).json({ data });
  } catch (err) {
    next(err);
  }
}

export async function confirmErrandHandler(req, res, next) {
  try {
    const data = await errandService.confirmErrand(
      req.user,
      req.params.id,
      req.app.locals.socketPublisher
    );
    res.status(200).json({ data });
  } catch (err) {
    next(err);
  }
}

export async function cancelErrandHandler(req, res, next) {
  try {
    const data = await errandService.cancelErrand(
      req.user,
      req.params.id,
      req.app.locals.socketPublisher
    );
    res.status(200).json({ data });
  } catch (err) {
    next(err);
  }
}

export async function updateCoordinationHandler(req, res, next) {
  try {
    const data = await errandService.updateCoordinationNote(
      req.user,
      req.params.id,
      req.validatedBody.note,
      req.app.locals.socketPublisher
    );
    res.status(200).json({ data });
  } catch (err) {
    next(err);
  }
}

export async function createReviewHandler(req, res, next) {
  try {
    const data = await reviewService.createReview(
      req.user,
      req.params.id,
      req.validatedBody,
      req.app.locals.socketPublisher
    );
    res.status(201).json({ data });
  } catch (err) {
    next(err);
  }
}
