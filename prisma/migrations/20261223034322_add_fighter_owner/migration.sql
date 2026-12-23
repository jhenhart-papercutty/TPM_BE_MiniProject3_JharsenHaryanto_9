/*
  Warnings:

  - Added the required column `userId` to the `Fighter` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `fighter` ADD COLUMN `userId` INTEGER NOT NULL;

-- AlterTable
ALTER TABLE `user` ADD COLUMN `name` VARCHAR(191) NULL;

-- AddForeignKey
ALTER TABLE `Fighter` ADD CONSTRAINT `Fighter_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
