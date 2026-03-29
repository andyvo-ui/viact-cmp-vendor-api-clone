import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { v4 as uuidv4 } from 'uuid';
import { ChatbotConversation } from 'src/database/models/chatbot-conversation.model';
import { ChatbotKnowledgeBase } from 'src/database/models/chatbot-knowledge-base.model';

@Injectable()
export class ChatbotService {
  constructor(
    @InjectModel(ChatbotConversation)
    private readonly conversationModel: typeof ChatbotConversation,
    @InjectModel(ChatbotKnowledgeBase)
    private readonly knowledgeBaseModel: typeof ChatbotKnowledgeBase,
  ) {}

  // ── Conversations ──────────────────────────────────────────────────────────

  async findConversations(
    siteId: string,
    userId: string,
    knowledgeBaseId?: string,
    category?: string,
    page = 1,
    limit = 20,
  ) {
    const offset = (page - 1) * limit;
    const where: any = { company_code: siteId, user_id: userId };
    if (knowledgeBaseId) where.kb_id = knowledgeBaseId;
    if (category) where.category = category;

    const { rows, count } = await this.conversationModel.findAndCountAll({
      where,
      order: [['created_at', 'DESC']],
      limit,
      offset,
    });
    return { data: rows, total: count, page, limit };
  }

  async createConversation(payload: {
    siteId: string;
    user_id: string;
    kb_id?: string;
    category?: string;
    title?: string;
  }) {
    return this.conversationModel.create({
      id: uuidv4(),
      title: payload.title ?? null,
      user_id: payload.user_id,
      company_code: payload.siteId,
      category: payload.category ?? null,
      kb_id: payload.kb_id ?? null,
    } as any);
  }

  async findConversationById(id: string) {
    return this.conversationModel.findOne({ where: { id } });
  }

  // ── Knowledge Bases ────────────────────────────────────────────────────────

  async findKnowledgeBases(
    siteId: string,
    search?: string,
    limit = 20,
    offset = 0,
  ) {
    const where: any = { company_code: siteId };
    if (search) {
      where.name = { [Op.like]: `%${search}%` };
    }

    const { rows, count } = await this.knowledgeBaseModel.findAndCountAll({
      where,
      order: [['created_at', 'DESC']],
      limit,
      offset,
    });
    return { data: rows, total: count, limit, offset };
  }

  async findKnowledgeBaseByName(siteId: string, name: string) {
    return this.knowledgeBaseModel.findOne({
      where: { company_code: siteId, name },
    });
  }

  async createKnowledgeBase(
    siteId: string,
    createdBy: string,
    payload: { name: string; description?: string },
  ) {
    return this.knowledgeBaseModel.create({
      id: uuidv4(),
      name: payload.name,
      description: payload.description ?? null,
      company_code: siteId,
      status: 'active',
      created_by: createdBy,
    } as any);
  }

  async updateKnowledgeBase(
    siteId: string,
    payload: { id: string; name?: string; description?: string },
  ) {
    const kb = await this.knowledgeBaseModel.findOne({
      where: { id: payload.id, company_code: siteId },
    });
    if (!kb) return null;
    await kb.update({
      ...(payload.name !== undefined ? { name: payload.name } : {}),
      ...(payload.description !== undefined
        ? { description: payload.description }
        : {}),
    });
    return kb;
  }

  async deleteKnowledgeBase(siteId: string, id: string) {
    const deleted = await this.knowledgeBaseModel.destroy({
      where: { id, company_code: siteId },
    });
    return { deleted };
  }
}
