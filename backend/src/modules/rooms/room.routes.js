const express = require('express');
const { authorize } = require('../../middlewares/roleMiddleware');
const { createRoomController } = require('./room.controller');

function createRoomRouter({ roomService, authenticate }) {
  const router = express.Router();
  const controller = createRoomController(roomService);

  router.get('/', authenticate, controller.listRooms);
  router.get('/:id', authenticate, controller.getRoomById);
  router.get('/:id/availability', authenticate, controller.getRoomAvailability);

  router.post('/', authenticate, authorize('STAFF', 'ADMIN'), controller.createRoom);
  router.patch('/:id', authenticate, authorize('STAFF', 'ADMIN'), controller.updateRoom);
  router.patch(
    '/:id/toggle-status',
    authenticate,
    authorize('STAFF', 'ADMIN'),
    controller.toggleRoomStatus
  );
  router.delete('/:id', authenticate, authorize('STAFF', 'ADMIN'), controller.deleteRoom);

  return router;
}

module.exports = {
  createRoomRouter,
};
