import { BadRequestException, Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { UserService } from './user.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { NotificationsService } from '../notification/notification.service';
import { ApiBadRequestResponse, ApiOkResponse, ApiOperation, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';

@ApiTags('users')
@Controller('users')
export class UserController {
    constructor(
        private readonly userService: UserService,
        private readonly notificationsService: NotificationsService
    ) { }

    @Get(':id')
    @ApiOperation({ summary: 'Get user by ID' })
    @ApiParam({ name: 'id', description: 'The unique identifier of the user' })
    @ApiOkResponse({ description: 'User found successfully.' })
    getUser(@Param('id') id: string) {
        return this.userService.getById(id);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update user details' })
    @ApiParam({ name: 'id', description: 'The unique UUID of the user to update' }) 
    @ApiOkResponse({ description: 'User updated successfully.' })
    updateUser(
        @Param('id') id: string,
        @Body() data: UpdateUserDto,
    ) {
        return this.userService.updateById(id, data);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete a specific user' })
    @ApiParam({ name: 'id', description: 'The unique UUID of the user to remove' }) 
    @ApiOkResponse({ description: 'User deleted.' })
    deleteUser(@Param('id') id: string) {
        return this.userService.deleteById(id);
    }

    @Delete("/admin/users")
    @ApiOperation({ summary: 'Delete all users (Requires confirmation + Admin Only)' })
    @ApiQuery({ name: 'confirm', description: 'Must be set to "true" to proceed', required: true })
    @ApiBadRequestResponse({ description: 'Confirmation query missing or invalid.' })
    deleteAllUsers(@Query('confirm') confirm: string) {
        if (confirm !== 'true') {
            throw new BadRequestException('You must provide ?confirm=true to delete all users');
        }
        return this.userService.deleteAll();
    }


}