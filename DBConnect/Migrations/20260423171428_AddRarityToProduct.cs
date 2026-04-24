using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DBConnect.Migrations
{
    public partial class AddRarityToProduct : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {

            // 2. Tạo bảng Rarities
            migrationBuilder.CreateTable(
                name: "Rarities",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Level = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Rarities", x => x.Id);
                });
            // 3. Thêm cột RarityId vào Products nhưng để nullable: true để tránh lỗi xung đột dữ liệu cũ
            migrationBuilder.AddColumn<int>(
                name: "RarityId",
                table: "Products",
                type: "int",
                nullable: true); // Sửa từ false thành true ở đây

            // 4. Tạo Index cho cột mới
            migrationBuilder.CreateIndex(
                name: "IX_Products_RarityId",
                table: "Products",
                column: "RarityId");

            // 5. Thêm khóa ngoại
            migrationBuilder.AddForeignKey(
                name: "FK_Products_Rarities_RarityId",
                table: "Products",
                column: "RarityId",
                principalTable: "Rarities",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Products_Rarities_RarityId",
                table: "Products");

            migrationBuilder.DropTable(
                name: "Rarities");

            migrationBuilder.DropIndex(
                name: "IX_Products_RarityId",
                table: "Products");

            migrationBuilder.DropColumn(
                name: "RarityId",
                table: "Products");

            migrationBuilder.CreateTable(
                name: "Students",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Birthday = table.Column<DateTime>(type: "datetime2", nullable: false),
                    FullName = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    StudentCode = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Students", x => x.Id);
                });
        }
    }
}