const prisma = require('../lib/prisma');

const getMessages = async (req, res) => {
  try {
    const currentUserId = req.user?.userId;
    const otherUserId = req.params.userId;

    if (!currentUserId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    if (!otherUserId) {
      return res.status(400).json({ message: 'User ID is required' });
    }

    const messages = await prisma.message.findMany({
      where: {
        OR: [
          {
            senderId: currentUserId,
            receiverId: otherUserId,
          },
          {
            senderId: otherUserId,
            receiverId: currentUserId,
          },
        ],
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    return res.status(200).json(messages);
  } catch (error) {
    console.error('Get messages error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = {
  getMessages,
};
