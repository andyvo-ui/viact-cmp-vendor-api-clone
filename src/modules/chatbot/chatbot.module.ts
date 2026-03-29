import { AuthModule } from 'src/auth/auth.module';
import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { ChatbotConversation } from 'src/database/models/chatbot-conversation.model';
import { ChatbotKnowledgeBase } from 'src/database/models/chatbot-knowledge-base.model';
import { ChatbotService } from './chatbot.service';
import { ChatbotController } from './chatbot.controller';

@Module({
  imports: [AuthModule, 
    SequelizeModule.forFeature([ChatbotConversation, ChatbotKnowledgeBase]),
  ],
  controllers: [ChatbotController],
  providers: [ChatbotService],
})
export class ChatbotModule {}
