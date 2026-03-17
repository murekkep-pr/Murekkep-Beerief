using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Murekkep.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddUserAndServiceItemParityFields : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Duration",
                table: "ServiceItems");

            migrationBuilder.AddColumn<DateTime>(
                name: "BirthDate",
                table: "Users",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "PhoneNumber",
                table: "Users",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<double>(
                name: "StandardDuration",
                table: "ServiceItems",
                type: "double precision",
                nullable: false,
                defaultValue: 0.0);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "BirthDate",
                table: "Users");

            migrationBuilder.DropColumn(
                name: "PhoneNumber",
                table: "Users");

            migrationBuilder.DropColumn(
                name: "StandardDuration",
                table: "ServiceItems");

            migrationBuilder.AddColumn<int>(
                name: "Duration",
                table: "ServiceItems",
                type: "integer",
                nullable: false,
                defaultValue: 0);
        }
    }
}
