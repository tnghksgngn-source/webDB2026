-- MySQL dump 10.13  Distrib 8.0.45, for Win64 (x86_64)
--
-- Host: localhost    Database: webdb2026
-- ------------------------------------------------------
-- Server version	8.0.45

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `board`
--

DROP TABLE IF EXISTS `board`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `board` (
  `type_id` int DEFAULT NULL,
  `board_id` int NOT NULL AUTO_INCREMENT COMMENT 'primary key',
  `p_id` int DEFAULT NULL,
  `loginid` varchar(10) NOT NULL,
  `password` varchar(20) DEFAULT NULL,
  `title` varchar(200) NOT NULL,
  `date` varchar(50) DEFAULT NULL,
  `content` text,
  PRIMARY KEY (`board_id`)
) ENGINE=InnoDB AUTO_INCREMENT=519 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='정수환입니다5';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `board`
--

LOCK TABLES `board` WRITE;
/*!40000 ALTER TABLE `board` DISABLE KEYS */;
INSERT INTO `board` VALUES (91,481,481,'M','111','ㄹㄹㄹ','2026.05.13:21시 49분 00초','ㄹㄹㄹㄹ'),(93,483,483,'U2','1','fff','2026.05.19:22시 41분 06초','ffff'),(93,484,484,'U2','1','444','2026.05.19:22시 41분 12초','4444'),(93,485,485,'U2','1','3333','2026.05.19:22시 41분 17초','3333'),(93,486,486,'U2','1','2222','2026.05.19:22시 41분 23초','222'),(93,487,487,'U2','1','eee','2026.05.19:22시 41분 37초','eeee'),(93,488,488,'U2','1','wwww','2026.05.19:22시 41분 42초','wwww'),(93,489,489,'U2','1','qqqq','2026.05.19:22시 41분 54초','qqq'),(93,490,490,'U2','1','111','2026.05.19:22시 42분 00초','111'),(93,491,491,'U2','111','111','2026.05.19:22시 42분 04초','111'),(93,492,492,'U2','1','1','2026.05.19:22시 42분 09초','1'),(93,493,493,'U2','1','1','2026.05.19:22시 42분 14초','111'),(93,494,494,'U2','1','1','2026.05.19:22시 42분 19초','1111'),(93,495,495,'U2','1','1','2026.05.19:22시 42분 26초','111'),(93,497,497,'U2','1','','2026.05.19:22시 44분 58초','ssss'),(93,498,498,'M','1','gg','2026.05.19:23시 10분 58초','gg'),(93,506,506,'admin','admin','[답변] : fff','2026-05-27 15:25:20','ssss'),(93,507,507,'admin','admin','[답변] : fff','2026-05-27 15:25:33','sssssssss'),(93,508,508,'admin','admin','[답변] : gg','2026-05-27 15:25:54','sssssss'),(93,509,509,'admin','admin','[답변] : 1','2026-05-27 15:31:58','mmmm'),(93,510,510,'admin','admin','[답변] : 1','2026-05-27 16:24:17','jjjj'),(93,511,511,'admin','admin','[답변] : 1','2026-05-27 16:28:30','wwwwwww'),(93,512,512,'M','admin','[답변] : 3333','2026-05-27 16:36:52','333333333333rrrr'),(93,513,513,'M','admin','[답변] : wwww','2026-05-27 16:39:01','wwwwwwtttttt'),(93,514,491,'M','admin','[답변] : 111','2026-05-27 17:01:31','ㅈㅈㅈㅈㅈㅈㅈㅈㅈㅈㅈㅈㅈㅈㅈㅈㅈㅈㅈㅈㅈㅈㅈㅈㅈㅈㅈㅈㅈㅈ'),(94,515,515,'M','1','rr','2026.06.02:22시 23분 04초','rr'),(94,516,515,'M','admin','[답변] : rr','2026-06-02 22:23:12','ffff'),(94,517,515,'M','admin','[답변] : rr','2026-06-02 22:25:46','wwww');
/*!40000 ALTER TABLE `board` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-06-02 22:47:04
