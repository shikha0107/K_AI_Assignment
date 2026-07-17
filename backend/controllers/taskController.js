import mongoose from 'mongoose';
import Task from '../models/Task.js';

const taskStatuses = ['Pending', 'In Progress', 'Completed'];
const taskPriorities = ['Low', 'Medium', 'High'];
const sortOptions = ['createdAt', 'dueDate', 'priority'];

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function parseTaskQuery(query) {
  const page = Number.parseInt(query.page ?? '1', 10);
  const limit = Number.parseInt(query.limit ?? '10', 10);
  const search = typeof query.search === 'string' ? query.search.trim().slice(0, 100) : '';

  if (!Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(limit) || limit < 1 || limit > 10) {
    const error = new Error('Page must be positive and limit must be between 1 and 10');
    error.status = 400;
    throw error;
  }
  if (query.status && !taskStatuses.includes(query.status)) {
    const error = new Error('Invalid status filter'); error.status = 400; throw error;
  }
  if (query.priority && !taskPriorities.includes(query.priority)) {
    const error = new Error('Invalid priority filter'); error.status = 400; throw error;
  }
  if (query.sort && !sortOptions.includes(query.sort)) {
    const error = new Error('Invalid sort option'); error.status = 400; throw error;
  }
  return { page, limit, search, status: query.status, priority: query.priority, sort: query.sort || 'createdAt' };
}

export const getTasks = async (req, res) => {
  const { page, limit, search, status, priority, sort } = parseTaskQuery(req.query);
  const filter = {
    owner: new mongoose.Types.ObjectId(req.user.id),
    ...(search && { title: { $regex: escapeRegex(search), $options: 'i' } }),
    ...(status && { status }),
    ...(priority && { priority })
  };
  const sortStage = sort === 'priority'
    ? { priorityRank: -1, createdAt: -1 }
    : { [sort]: sort === 'createdAt' ? -1 : 1, createdAt: -1 };
  const [tasks, total] = await Promise.all([
    Task.aggregate([
      { $match: filter },
      { $addFields: { priorityRank: { $switch: { branches: [
        { case: { $eq: ['$priority', 'High'] }, then: 3 },
        { case: { $eq: ['$priority', 'Medium'] }, then: 2 }
      ], default: 1 } } } },
      { $sort: sortStage },
      { $skip: (page - 1) * limit },
      { $limit: limit },
      { $project: { priorityRank: 0 } }
    ]),
    Task.countDocuments(filter)
  ]);
  res.json({ tasks, pagination: { page, pages: Math.ceil(total / limit), total, limit } });
};

export const createTask = async (req, res) => {
  const task = await Task.create({ ...req.body, owner: req.user.id });
  res.status(201).json(task);
};

export const updateTask = async (req, res) => {
  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, owner: req.user.id }, req.body, { new: true, runValidators: true }
  );
  if (!task) return res.status(404).json({ message: 'Task not found' });
  res.json(task);
};

export const deleteTask = async (req, res) => {
  const task = await Task.findOneAndDelete({ _id: req.params.id, owner: req.user.id });
  if (!task) return res.status(404).json({ message: 'Task not found' });
  res.status(204).send();
};
