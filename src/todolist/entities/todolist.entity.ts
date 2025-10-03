import { base } from "../../user/Entity/base.entity";
import { User } from "../../user/Entity/user.entity";
import { Column, Entity, ManyToOne, JoinColumn } from "typeorm";

@Entity()
export class Todolist extends base {
  @Column()
  title: string;

  @Column()
  description: string;

  @ManyToOne(() => User, (user) => user.todo)
  @JoinColumn({ name: "userId" }) // optional, makes column name explicit
  user: User;
  // static user: User;
}
