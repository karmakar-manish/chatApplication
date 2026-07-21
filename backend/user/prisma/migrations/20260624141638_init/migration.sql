-- CreateTable
CREATE TABLE "IUser" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,

    CONSTRAINT "IUser_pkey" PRIMARY KEY ("id")
);
