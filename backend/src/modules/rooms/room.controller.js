const ApiError = require('../../utils/ApiError');
const { validateRoomInput } = require('./room.validation');

function createRoomController(roomService) {
  async function listRooms(req, res, next) {
    try {
      const rooms = await roomService.listRooms(req.query);
      return res.status(200).json({
        success: true,
        data: { rooms },
      });
    } catch (err) {
      return next(err);
    }
  }

  async function getRoomById(req, res, next) {
    try {
      const room = await roomService.getRoomById(req.params.id);
      return res.status(200).json({
        success: true,
        data: { room },
      });
    } catch (err) {
      return next(err);
    }
  }

  async function getRoomAvailability(req, res, next) {
    try {
      const availability = await roomService.getRoomAvailability(
        req.params.id,
        req.query.date
      );
      return res.status(200).json({
        success: true,
        data: availability,
      });
    } catch (err) {
      return next(err);
    }
  }

  async function createRoom(req, res, next) {
    try {
      const validation = validateRoomInput(req.body, { partial: false });
      if (!validation.isValid) {
        throw new ApiError(400, 'Validation failed', validation.errors);
      }

      const room = await roomService.createRoom(validation.data);
      return res.status(201).json({
        success: true,
        message: 'Room created successfully',
        data: { room },
      });
    } catch (err) {
      return next(err);
    }
  }

  async function updateRoom(req, res, next) {
    try {
      const validation = validateRoomInput(req.body, { partial: true });
      if (!validation.isValid) {
        throw new ApiError(400, 'Validation failed', validation.errors);
      }
      if (Object.keys(validation.data).length === 0) {
        throw new ApiError(400, 'Provide at least one field to update');
      }

      const room = await roomService.updateRoom(req.params.id, validation.data);
      return res.status(200).json({
        success: true,
        message: 'Room updated successfully',
        data: { room },
      });
    } catch (err) {
      return next(err);
    }
  }

  async function toggleRoomStatus(req, res, next) {
    try {
      const room = await roomService.toggleRoomStatus(req.params.id);
      return res.status(200).json({
        success: true,
        message: `Room status updated to ${room.status}`,
        data: { room },
      });
    } catch (err) {
      return next(err);
    }
  }

  async function deleteRoom(req, res, next) {
    try {
      await roomService.deleteRoom(req.params.id);
      return res.status(200).json({
        success: true,
        message: 'Room deleted successfully',
      });
    } catch (err) {
      return next(err);
    }
  }

  return {
    listRooms,
    getRoomById,
    getRoomAvailability,
    createRoom,
    updateRoom,
    toggleRoomStatus,
    deleteRoom,
  };
}

module.exports = {
  createRoomController,
};
