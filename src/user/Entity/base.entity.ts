import { CreateDateColumn,Entity, PrimaryGeneratedColumn} from "typeorm";

@Entity()
export abstract class base {
    @PrimaryGeneratedColumn('uuid')
    id: number;

    @CreateDateColumn()
    createdAt: Date;
     }