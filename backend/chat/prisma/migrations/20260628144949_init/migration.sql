-- CreateTable
CREATE TABLE "IChat" (
    "id" SERIAL NOT NULL,
    "users" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "IChat_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LatestMessage" (
    "id" SERIAL NOT NULL,
    "text" TEXT NOT NULL,
    "sender" TEXT NOT NULL,
    "chatId" INTEGER NOT NULL,

    CONSTRAINT "LatestMessage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "LatestMessage_chatId_key" ON "LatestMessage"("chatId");

-- AddForeignKey
ALTER TABLE "LatestMessage" ADD CONSTRAINT "LatestMessage_chatId_fkey" FOREIGN KEY ("chatId") REFERENCES "IChat"("id") ON DELETE CASCADE ON UPDATE CASCADE;
