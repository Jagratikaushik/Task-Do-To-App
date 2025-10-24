using TaskApi.Models;
using System.Text.Json.Serialization;
using System.Text.Json;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Configure JSON options for minimal APIs
builder.Services.ConfigureHttpJsonOptions(options =>
{
    options.SerializerOptions.Converters.Add(new JsonStringEnumConverter());
    options.SerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
});

builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader());
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors();
app.UseHttpsRedirection();

List<TaskItem> tasks = new();

// Get all tasks with filtering
app.MapGet("/api/tasks", (string? category, bool? completed) =>
{
    var result = tasks.AsEnumerable();
    
    if (!string.IsNullOrEmpty(category))
        result = result.Where(t => t.Category.Equals(category, StringComparison.OrdinalIgnoreCase));
    
    if (completed.HasValue)
        result = result.Where(t => t.IsCompleted == completed.Value);
    
    return Results.Ok(result.OrderBy(t => t.IsCompleted).ThenByDescending(t => t.Priority));
});

// Create a task
app.MapPost("/api/tasks", (TaskItem newTask) =>
{
    if (string.IsNullOrWhiteSpace(newTask.Description))
        return Results.BadRequest("Description is required");
    
    newTask.Id = Guid.NewGuid();
    newTask.CreatedAt = DateTime.UtcNow;
    tasks.Add(newTask);
    return Results.Created($"/api/tasks/{newTask.Id}", newTask);
});

app.MapPut("/api/tasks/{id}", (Guid id, TaskItem updatedTask) =>
{
    var task = tasks.FirstOrDefault(t => t.Id == id);
    if (task == null) return Results.NotFound();

    task.Description = updatedTask.Description;
    task.IsCompleted = updatedTask.IsCompleted;
    task.DueDate = updatedTask.DueDate;
    task.Priority = updatedTask.Priority;
    task.Category = updatedTask.Category;
    return Results.NoContent();
});

app.MapDelete("/api/tasks/{id}", (Guid id) =>
{
    var task = tasks.FirstOrDefault(t => t.Id == id);
    if (task == null) return Results.NotFound();

    tasks.Remove(task);
    return Results.NoContent();
});

app.Run();