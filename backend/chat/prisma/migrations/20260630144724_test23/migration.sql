/*
  Warnings:

  - You are about to drop the `LatestMessage` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[latestMessageId]` on the table `IChat` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `chatId` to the `IMessage` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "LatestMessage" DROP CONSTRAINT "LatestMessage_chatId_fkey";

-- AlterTable
ALTER TABLE "IChat" ADD COLUMN     "latestMessageId" INTEGER;

-- AlterTable
ALTER TABLE "IMessage" ADD COLUMN     "chatId" INTEGER NOT NULL;

-- DropTable
DROP TABLE "LatestMessage";

-- CreateIndex
CREATE UNIQUE INDEX "IChat_latestMessageId_key" ON "IChat"("latestMessageId");

-- AddForeignKey
ALTER TABLE "IChat" ADD CONSTRAINT "IChat_latestMessageId_fkey" FOREIGN KEY ("latestMessageId") REFERENCES "IMessage"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IMessage" ADD CONSTRAINT "IMessage_chatId_fkey" FOREIGN KEY ("chatId") REFERENCES "IChat"("id") ON DELETE CASCADE ON UPDATE CASCADE;
