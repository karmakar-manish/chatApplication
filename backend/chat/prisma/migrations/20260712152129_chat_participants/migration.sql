/*
  Warnings:

  - You are about to drop the column `users` on the `IChat` table. All the data in the column will be lost.
  - You are about to drop the column `sender` on the `IMessage` table. All the data in the column will be lost.
  - Added the required column `senderId` to the `IMessage` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "IChat" DROP COLUMN "users";

-- AlterTable
ALTER TABLE "IMessage" DROP COLUMN "sender",
ADD COLUMN     "senderId" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "IChatParticipant" (
    "id" SERIAL NOT NULL,
    "userId" TEXT NOT NULL,
    "chatId" INTEGER NOT NULL,
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "IChatParticipant_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "IChatParticipant_userId_chatId_key" ON "IChatParticipant"("userId", "chatId");

-- AddForeignKey
ALTER TABLE "IChatParticipant" ADD CONSTRAINT "IChatParticipant_chatId_fkey" FOREIGN KEY ("chatId") REFERENCES "IChat"("id") ON DELETE CASCADE ON UPDATE CASCADE;
