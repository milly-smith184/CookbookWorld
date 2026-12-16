CREATE DATABASE  IF NOT EXISTS `cookbookworld` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;
USE `cookbookworld`;
-- MySQL dump 10.13  Distrib 8.0.46, for macos15 (arm64)
--
-- Host: localhost    Database: cookbookworld
-- ------------------------------------------------------
-- Server version	9.6.0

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
SET @MYSQLDUMP_TEMP_LOG_BIN = @@SESSION.SQL_LOG_BIN;
SET @@SESSION.SQL_LOG_BIN= 0;

--
-- GTID state at the beginning of the backup 
--

SET @@GLOBAL.GTID_PURGED=/*!80000 '+'*/ 'c29fb65c-052e-11f1-9856-ccd7d295768f:1-114';

--
-- Table structure for table `newsletter_subscribers`
--

DROP TABLE IF EXISTS `newsletter_subscribers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `newsletter_subscribers` (
  `id` int NOT NULL AUTO_INCREMENT,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `subscribed_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `newsletter_subscribers`
--

LOCK TABLES `newsletter_subscribers` WRITE;
/*!40000 ALTER TABLE `newsletter_subscribers` DISABLE KEYS */;
INSERT INTO `newsletter_subscribers` VALUES (1,'milly_smith@yahoo.com','2026-11-28 03:14:25'),(2,'dylondavis@outlook.com','2026-11-28 03:15:21'),(3,'smithjewel145@gmail.com','2026-11-28 03:15:28'),(5,'marlon_peter@gmail.com','2026-12-11 11:12:46'),(6,'harmony.lezama@yahoo.com','2026-12-13 14:29:36');
/*!40000 ALTER TABLE `newsletter_subscribers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `saved_recipes`
--

DROP TABLE IF EXISTS `saved_recipes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `saved_recipes` (
  `saved_recipe_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `spoonacular_recipe_id` int NOT NULL,
  `recipe_title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `recipe_image` varchar(1000) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `saved_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`saved_recipe_id`),
  UNIQUE KEY `uq_user_saved_recipe` (`user_id`,`spoonacular_recipe_id`),
  KEY `idx_saved_recipes_user_saved` (`user_id`,`saved_at`),
  CONSTRAINT `fk_saved_recipes_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=37 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `saved_recipes`
--

LOCK TABLES `saved_recipes` WRITE;
/*!40000 ALTER TABLE `saved_recipes` DISABLE KEYS */;
INSERT INTO `saved_recipes` VALUES (4,1,652332,'Monastery soup','https://img.spoonacular.com/recipes/652332-556x370.jpg','2026-11-20 06:46:33'),(5,1,656481,'Poached Egg With Spinach and Tomato','https://img.spoonacular.com/recipes/656481-556x370.jpg','2026-11-20 06:51:58'),(6,1,655540,'Pecan-Baked Ham','https://img.spoonacular.com/recipes/655540-556x370.jpg','2026-11-20 07:03:44'),(8,1,633786,'Baked Scallops With Parma Ham','https://img.spoonacular.com/recipes/633786-312x231.jpg','2026-11-20 07:18:46'),(20,1,661249,'Spinach & Ham Quiche','https://img.spoonacular.com/recipes/661249-312x231.jpg','2026-11-20 07:32:43'),(22,1,654879,'Pasta Roses With Zucchini and Ham','https://img.spoonacular.com/recipes/654879-312x231.jpg','2026-11-20 07:34:48'),(25,1,660727,'Southwestern Tomato Jam','https://img.spoonacular.com/recipes/660727-312x231.jpg','2026-11-22 20:15:50'),(26,2,982376,'Chicken Noodle Casserole Dish','https://img.spoonacular.com/recipes/982376-556x370.jpg','2026-11-26 04:06:10');
/*!40000 ALTER TABLE `saved_recipes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `user_id` int NOT NULL AUTO_INCREMENT,
  `first_name` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `last_name` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(254) COLLATE utf8mb4_unicode_ci NOT NULL,
  `contact_number` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `security_question` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `security_answer_hash` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `uq_users_email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Milagro','Smith','milly_smith@yahoo.com','8684628563','$2b$12$ipi/bcqtGR77h1JjnXA2LObpKAtNDv3/0Vtl33MiiAsc3uIVSWCoa','2026-11-15 17:05:52','2026-12-12 02:19:27','What was your childhood nickname?','$2b$12$XxOOIoPvFqsHlzECItJcXe38mGzBVBtlr5fPva72y8J9HQA1wisly'),(2,'Jewel','Smith','smithjewel145@gmail.com','8687658970','$2b$12$ZKQfmQ9DxDIm4aGsXTMfQ.TR9x0e7iEI921ocR0wtLqjyzCaViSq.','2026-11-17 00:13:05','2026-11-26 04:06:52','What was your childhood nickname?','$2b$12$U6RAWcy1RBHgbe8oWxxnxOF4E4MuhE2BdPHazOpZbNG/hsU82UzMS'),(3,'Dylon','Davis','dylondavis@outlook.com',NULL,'$2b$12$HxgskZSsK1sgdZRjJ3nVSe.BuJnk98v5gP2HuswESLeJsEQSa6.Y.','2026-11-22 23:19:59','2026-11-26 02:53:00','What was your childhood nickname?','$2b$12$U0pdiAuFVrlS8zek1sEqBecbibeJyrbB4Xz.kvj2CqaFH4GtFidrK'),(4,'Harmony','Lezama','harmony.lezama@yahoo.com','8684628354','$2b$12$rIPpXZhczAnpvV0wOq6FOevKIx5tGS8jA0qCQqDrUKxtD5fDgZgEi','2026-12-12 15:41:19','2026-12-13 03:44:34','What was the name of your first pet?','$2b$12$zlYhF51Br0qp8lg00MePXe22JWF1VGCl6Pqktktvb6CqCcReauzPy');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'cookbookworld'
--
SET @@SESSION.SQL_LOG_BIN = @MYSQLDUMP_TEMP_LOG_BIN;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-13 11:38:25
