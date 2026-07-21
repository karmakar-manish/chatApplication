-- CreateEnum
CREATE TYPE "MessageType" AS ENUM ('text', 'image');

-- CreateTable
CREATE TABLE "IMessage" (
    "id" SERIAL NOT NULL,
    "sender" TEXT NOT NULL,
    "text" TEXT,
    "imageUrl" TEXT,
    "imagePublicId" TEXT,
    "messageType" "MessageType" NOT NULL,
    "seen" BOOLEAN NOT NULL DEFAULT false,
    "seenAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "IMessage_pkey" PRIMARY KEY ("id")
);
