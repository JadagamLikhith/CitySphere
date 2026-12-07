export interface AssistantMessageDto {
  readonly id: string;
  readonly role: 'user' | 'assistant';
  readonly content: string;
  readonly createdAt: string;
}

export interface AssistantConversationSummaryDto {
  readonly id: string;
  readonly title: string;
  readonly citySlug?: string;
  readonly updatedAt: string;
}

export interface AssistantPromptRequestDto {
  readonly conversationId?: string;
  readonly citySlug?: string;
  readonly prompt: string;
}
