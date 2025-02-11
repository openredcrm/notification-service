import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity()
export class Staff {
  @PrimaryColumn()
  id: string;

  @Column()
  first_name: string;

  @Column()
  last_name: string;

  @Column({ unique: true })
  email: string;

  @Column({ nullable: true })
  cellphone: string;

  @Column({
    type: 'enum',
    enum: ['Male', 'Female', 'Other'],
  })
  gender: string;

  @Column({ nullable: true })
  birth_date: Date;

  @Column({ nullable: true })
  occupation: string;

  @Column({ nullable: true })
  address: string;

  @Column({ nullable: true })
  phone: string;

  @Column('uuid')
  uuid: string;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  created_at: Date;

  @Column({
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  updated_at: Date;

  @Column({ nullable: true })
  ci: string;
}
