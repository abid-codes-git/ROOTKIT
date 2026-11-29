const { ROOM_TYPES, ROOM_STATUSES } = require('./room.model');

function normalizeAmenities(input) {
  if (Array.isArray(input)) {
    return [...new Set(input.map((item) => String(item).trim()).filter(Boolean))];
  }
  if (typeof input === 'string') {
    return [...new Set(input.split(',').map((item) => item.trim()).filter(Boolean))];
  }
  return [];
}

function validateRoomInput(body = {}, { partial = false } = {}) {
  const errors = {};
  const data = {};

  if (!partial || body.name !== undefined) {
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    if (name.length < 2) {
      errors.name = 'Room name must be at least 2 characters';
    } else {
      data.name = name;
    }
  }

  if (!partial || body.room_number !== undefined) {
    const roomNumber = typeof body.room_number === 'string' ? body.room_number.trim() : '';
    if (roomNumber.length < 1) {
      errors.room_number = 'Room number is required';
    } else {
      data.room_number = roomNumber;
    }
  }

  if (!partial || body.type !== undefined) {
    if (!ROOM_TYPES.includes(body.type)) {
      errors.type = `Room type must be one of: ${ROOM_TYPES.join(', ')}`;
    } else {
      data.type = body.type;
    }
  }

  if (!partial || body.capacity !== undefined) {
    const capacity = Number(body.capacity);
    if (!Number.isInteger(capacity) || capacity < 1) {
      errors.capacity = 'Capacity must be a positive whole number';
    } else {
      data.capacity = capacity;
    }
  }

  if (!partial || body.building !== undefined) {
    const building = typeof body.building === 'string' ? body.building.trim() : '';
    if (building.length < 1) {
      errors.building = 'Building name is required';
    } else {
      data.building = building;
    }
  }

  if (!partial || body.floor !== undefined) {
    const floor = body.floor !== undefined && body.floor !== null ? String(body.floor).trim() : '';
    if (floor.length < 1) {
      errors.floor = 'Floor is required';
    } else {
      data.floor = floor;
    }
  }

  if (body.amenities !== undefined) {
    data.amenities = normalizeAmenities(body.amenities);
  } else if (!partial) {
    data.amenities = [];
  }

  if (body.status !== undefined) {
    if (!ROOM_STATUSES.includes(body.status)) {
      errors.status = `Status must be one of: ${ROOM_STATUSES.join(', ')}`;
    } else {
      data.status = body.status;
    }
  } else if (!partial) {
    data.status = 'ACTIVE';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data,
  };
}

module.exports = {
  normalizeAmenities,
  validateRoomInput,
};
