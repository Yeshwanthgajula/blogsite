<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: http://localhost:3000");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

$method = $_SERVER["REQUEST_METHOD"];

// Handle CORS request

if ($method === "OPTIONS") {
    http_response_code(204);
    exit;
}

// Handle PUT request with image upload

if ($method === "POST" &&
    ($_POST["_method"] ?? "") === "PUT") {

    $method = "PUT";
}


// Send JSON response

function sendResponse($status, $data) {

    http_response_code($status);

    echo json_encode($data);

    exit;
}


// Validate blog ID

function getBlogId() {

    $id = filter_var(
        $_GET["id"] ?? null,
        FILTER_VALIDATE_INT
    );

    if (!$id || $id < 1) {

        sendResponse(400, [
            "message" => "Invalid blog ID"
        ]);
    }

    return $id;
}


// Validate blog form

function validateBlog($data) {

    if (!is_array($data) ||
        !is_string($data["title"] ?? null) ||
        !is_string($data["description"] ?? null) ||
        !is_string($data["publish_date"] ?? null)) {

        sendResponse(400, [
            "message" => "Invalid form data"
        ]);
    }

    $title = trim($data["title"]);
    $description = trim($data["description"]);
    $publishDate = trim($data["publish_date"]);

    if ($title === "" ||
        $description === "" ||
        $publishDate === "") {

        sendResponse(400, [
            "message" => "All fields are required"
        ]);
    }

    if (mb_strlen($title) > 255) {

        sendResponse(400, [
            "message" => "Title is too long"
        ]);
    }

    if (strlen($description) > 65535) {

        sendResponse(400, [
            "message" => "Description is too long"
        ]);
    }

    if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $publishDate)) {

        sendResponse(400, [
            "message" => "Invalid publish date"
        ]);
    }

    $date = DateTime::createFromFormat(
        "!Y-m-d",
        $publishDate
    );

    if (!$date ||
        $date->format("Y-m-d") !== $publishDate ||
        $publishDate < "1000-01-01") {

        sendResponse(400, [
            "message" => "Invalid publish date"
        ]);
    }

    return [$title, $description, $publishDate];
}


// Upload image

function uploadImage() {

    if (!isset($_FILES["image"]) ||
        $_FILES["image"]["error"] !== UPLOAD_ERR_OK) {

        sendResponse(400, [
            "message" => "Please select a valid image"
        ]);
    }

    $temporaryPath = $_FILES["image"]["tmp_name"];

    if (!is_uploaded_file($temporaryPath)) {

        sendResponse(400, [
            "message" => "Invalid uploaded file"
        ]);
    }

    $fileType = mime_content_type($temporaryPath);

    $allowedTypes = [
        "image/jpeg" => "jpg",
        "image/png" => "png",
        "image/webp" => "webp"
    ];

    if (!isset($allowedTypes[$fileType]) ||
        @getimagesize($temporaryPath) === false) {

        sendResponse(400, [
            "message" => "Invalid image format"
        ]);
    }

    if ($_FILES["image"]["size"] > 5 * 1024 * 1024) {

        sendResponse(400, [
            "message" => "Image must not exceed 5 MB"
        ]);
    }

    $uploadDirectory = __DIR__ . "/uploads/";

    if (!is_dir($uploadDirectory)) {

        if (!mkdir($uploadDirectory, 0755, true)) {

            sendResponse(500, [
                "message" => "Unable to create uploads folder"
            ]);
        }
    }

    $fileName = bin2hex(random_bytes(16))
        . "." . $allowedTypes[$fileType];

    $destinationPath = $uploadDirectory . $fileName;

    if (!move_uploaded_file(
        $temporaryPath,
        $destinationPath
    )) {

        sendResponse(500, [
            "message" => "Image upload failed"
        ]);
    }

    return "uploads/" . $fileName;
}


// Delete uploaded image

function deleteImage($image) {

    if (!is_string($image)) {
        return;
    }

    if (preg_match(
        '#^uploads/[a-f0-9]{32}\.(jpg|png|webp)$#',
        $image
    )) {

        $imagePath = __DIR__ . "/" . $image;

        if (is_file($imagePath)) {

            if (!@unlink($imagePath)) {

                error_log("Unable to delete image");
            }
        }
    }
}


try {

    require_once __DIR__ . "/db.php";

    $dbh->setAttribute(
        PDO::ATTR_ERRMODE,
        PDO::ERRMODE_EXCEPTION
    );


    // GET - Display all blogs or individual blog

    if ($method === "GET") {

        if (isset($_GET["id"])) {

            $id = getBlogId();

            $stmt = $dbh->prepare(
                "SELECT * FROM blogs WHERE id = ?"
            );

            $stmt->execute([$id]);

            $blog = $stmt->fetch(PDO::FETCH_ASSOC);

            if (!$blog) {

                sendResponse(404, [
                    "message" => "Blog not found"
                ]);
            }

            sendResponse(200, $blog);

        } else {

            $stmt = $dbh->query(
                "SELECT * FROM blogs ORDER BY id DESC"
            );

            $blogs = $stmt->fetchAll(PDO::FETCH_ASSOC);

            sendResponse(200, $blogs);
        }
    }


    // POST - Add new blog

    if ($method === "POST") {

        [$title, $description, $publishDate] =
            validateBlog($_POST);

        $imagePath = uploadImage();

        try {

            $stmt = $dbh->prepare(
                "INSERT INTO blogs
                (title, description, image, publish_date)
                VALUES (?, ?, ?, ?)"
            );

            $stmt->execute([
                $title,
                $description,
                $imagePath,
                $publishDate
            ]);

        } catch (PDOException $error) {

            deleteImage($imagePath);

            throw $error;
        }

        sendResponse(201, [
            "message" => "Blog added successfully",
            "id" => $dbh->lastInsertId(),
            "title" => $title,
            "description" => $description,
            "image" => $imagePath,
            "publish_date" => $publishDate
        ]);
    }


    // PUT - Update existing blog

    if ($method === "PUT") {

        $id = getBlogId();

        $data = $_SERVER["REQUEST_METHOD"] === "POST"
            ? $_POST
            : json_decode(
                file_get_contents("php://input"),
                true
            );

        [$title, $description, $publishDate] =
            validateBlog($data);

        $stmt = $dbh->prepare(
            "SELECT * FROM blogs WHERE id = ?"
        );

        $stmt->execute([$id]);

        $blog = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$blog) {

            sendResponse(404, [
                "message" => "Blog not found"
            ]);
        }

        $oldImage = $blog["image"];
        $imagePath = $oldImage;

        // Upload replacement image if selected

        if (isset($_FILES["image"]) &&
            $_FILES["image"]["error"] !== UPLOAD_ERR_NO_FILE) {

            $imagePath = uploadImage();
        }

        try {

            $stmt = $dbh->prepare(
                "UPDATE blogs
                 SET title = ?,
                     description = ?,
                     image = ?,
                     publish_date = ?
                 WHERE id = ?"
            );

            $stmt->execute([
                $title,
                $description,
                $imagePath,
                $publishDate,
                $id
            ]);

        } catch (PDOException $error) {

            if ($imagePath !== $oldImage) {

                deleteImage($imagePath);
            }

            throw $error;
        }

        // Delete old image after successful update

        if ($imagePath !== $oldImage) {

            deleteImage($oldImage);
        }

        sendResponse(200, [
            "message" => "Blog updated successfully",
            "id" => $id,
            "title" => $title,
            "description" => $description,
            "image" => $imagePath,
            "publish_date" => $publishDate
        ]);
    }


    // DELETE - Delete existing blog

    if ($method === "DELETE") {

        $id = getBlogId();

        $stmt = $dbh->prepare(
            "SELECT image FROM blogs WHERE id = ?"
        );

        $stmt->execute([$id]);

        $blog = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$blog) {

            sendResponse(404, [
                "message" => "Blog not found"
            ]);
        }

        $stmt = $dbh->prepare(
            "DELETE FROM blogs WHERE id = ?"
        );

        $stmt->execute([$id]);

        deleteImage($blog["image"]);

        sendResponse(200, [
            "message" => "Blog deleted successfully"
        ]);
    }


    // Unsupported request method

    sendResponse(405, [
        "message" => "Method not allowed"
    ]);

} catch (Throwable $error) {

    error_log($error->getMessage());

    sendResponse(500, [
        "message" => "Server operation failed"
    ]);
}