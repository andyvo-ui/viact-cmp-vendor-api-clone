import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  ServiceUnavailableException,
} from '@nestjs/common';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import { ChatbotService } from './chatbot.service';

@Controller('chatbot')
@UseGuards(UmsAuthGuard)
@RawResponse()
export class ChatbotController {
  constructor(private readonly chatbotService: ChatbotService) {}

  // ── Knowledge Base ─────────────────────────────────────────────────────────

  @Get('knowledge-base')
  async findKnowledgeBases(
    @AuthUser() user: AuthUserType,
    @Query('search') search?: string,
    @Query('from') _from?: string,
    @Query('to') _to?: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    return this.chatbotService.findKnowledgeBases(
      user.siteId,
      search,
      limit ? parseInt(limit, 10) : 20,
      offset ? parseInt(offset, 10) : 0,
    );
  }

  @Get('knowledge-base/:name')
  async findKnowledgeBaseByName(
    @AuthUser() user: AuthUserType,
    @Param('name') name: string,
  ) {
    return this.chatbotService.findKnowledgeBaseByName(user.siteId, name);
  }

  @Post('knowledge-base')
  async createKnowledgeBase(
    @AuthUser() user: AuthUserType,
    @Body('name') name: string,
    @Body('description') description?: string,
  ) {
    const userId =
      (user as any).sub ?? (user as any).userId ?? 'unknown';
    return this.chatbotService.createKnowledgeBase(user.siteId, userId, {
      name,
      description,
    });
  }

  @Put('knowledge-base')
  async updateKnowledgeBase(
    @AuthUser() user: AuthUserType,
    @Body('id') id: string,
    @Body('name') name?: string,
    @Body('description') description?: string,
  ) {
    return this.chatbotService.updateKnowledgeBase(user.siteId, {
      id,
      name,
      description,
    });
  }

  @Delete('knowledge-base/:id')
  async deleteKnowledgeBase(
    @AuthUser() user: AuthUserType,
    @Param('id') id: string,
  ) {
    return this.chatbotService.deleteKnowledgeBase(user.siteId, id);
  }

  // ── Conversation Setup ─────────────────────────────────────────────────────

  @Post('setup-conversation')
  async setupConversation(
    @AuthUser() user: AuthUserType,
    @Body('conversationId') _conversationId?: string,
    @Body('knowledgeBaseId') knowledgeBaseId?: string,
    @Body('isNewConversation') _isNewConversation?: boolean,
  ) {
    const userId =
      (user as any).sub ?? (user as any).userId ?? 'unknown';
    return this.chatbotService.createConversation({
      siteId: user.siteId,
      user_id: userId,
      kb_id: knowledgeBaseId,
    });
  }

  @Post('setup-ptw-faq-conversation')
  async setupPtwFaqConversation(
    @AuthUser() user: AuthUserType,
    @Body('conversationId') _conversationId?: string,
    @Body('knowledgeBaseId') knowledgeBaseId?: string,
    @Body('isNewConversation') _isNewConversation?: boolean,
  ) {
    const userId =
      (user as any).sub ?? (user as any).userId ?? 'unknown';
    return this.chatbotService.createConversation({
      siteId: user.siteId,
      user_id: userId,
      kb_id: knowledgeBaseId,
      category: 'ptw_faq',
    });
  }

  // ── Conversation CRUD ──────────────────────────────────────────────────────

  @Get('conversation')
  async findConversations(
    @AuthUser() user: AuthUserType,
    @Query('knowledgeBaseId') knowledgeBaseId?: string,
    @Query('limit') limit?: string,
    @Query('page') page?: string,
    @Query('category') category?: string,
  ) {
    const userId =
      (user as any).sub ?? (user as any).userId ?? 'unknown';
    return this.chatbotService.findConversations(
      user.siteId,
      userId,
      knowledgeBaseId,
      category,
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 20,
    );
  }

  @Get('conversation/:id')
  async findConversationById(@Param('id') id: string) {
    return this.chatbotService.findConversationById(id);
  }

  @Post('conversation')
  async sendConversation() {
    throw new ServiceUnavailableException('AI service not configured');
  }

  @Post('conversation/feedback')
  async conversationFeedback() {
    throw new ServiceUnavailableException('AI service not configured');
  }

  @Post('conversation/files')
  async conversationFiles() {
    throw new ServiceUnavailableException('AI service not configured');
  }

  // ── Files ──────────────────────────────────────────────────────────────────

  @Post('files/upload')
  async uploadFile() {
    throw new ServiceUnavailableException('S3 not configured');
  }

  // ── Webhook ────────────────────────────────────────────────────────────────

  @Post('webhook')
  async webhook() {
    return 'ok';
  }
}
