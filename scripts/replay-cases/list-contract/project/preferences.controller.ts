import { BadRequestException, Body, Controller, Get, Put } from '@nestjs/common';
import { ApiBody, ApiOkResponse } from '@nestjs/swagger';

const payload = {
  type: 'object' as const,
  required: ['topics'],
  properties: { topics: { type: 'array' as const, items: { type: 'string' as const } } },
  example: { topics: ['travel'] },
};

@Controller('preferences')
export class PreferencesController {
  private topics: string[] = [];

  @Get()
  @ApiOkResponse({ schema: payload })
  read() {
    return { topics: [...this.topics] };
  }

  @Put()
  @ApiBody({ schema: payload })
  @ApiOkResponse({ schema: payload })
  replace(@Body() body: { topics: unknown }) {
    if (!Array.isArray(body?.topics) || body.topics.some(value => typeof value !== 'string')) {
      throw new BadRequestException('Expected an array of topic keys');
    }
    this.topics = [...body.topics];
    return { topics: [...this.topics] };
  }
}
