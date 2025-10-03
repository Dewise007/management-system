import { Entity, Column, OneToMany } from 'typeorm';
import { base } from './base.entity';
import { Role } from '../../enum/role.enum';
import { Todolist } from '../../todolist/entities/todolist.entity';

@Entity()
export class User extends base {
  @Column()
  name: string;

  @Column({
    unique: true,
  })
  email: string;

  @Column()
  password: string;

  @Column({
    type: 'enum',
    enum: Role,
    default: Role.User,
  })
  role: Role;

  @OneToMany(() => Todolist, (todolist) => todolist.user)
  todo: Todolist[];
    
   
    
  

  // @OneToMany(() => Todolist, (todolist) => todolist.user)
  // todolists: Todolist[];
}
